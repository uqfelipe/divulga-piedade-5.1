import { QueryClient } from '@tanstack/react-query';
import { logger } from '@/utils/logger';

type QueryKey = readonly unknown[];

// Debounce individual por query key
const pendingInvalidations = new Map<string, NodeJS.Timeout>();

// Sistema de batching para agrupar múltiplas invalidações
const batchQueue = new Set<string>();
let batchTimeout: NodeJS.Timeout | null = null;
let batchQueryClient: QueryClient | null = null;

// Delay para processar o batch após as invalidações serem agendadas
const BATCH_DELAY = 50;

/**
 * Processa todas as query keys acumuladas no batch de uma vez
 */
function processBatch() {
  if (!batchQueryClient || batchQueue.size === 0) {
    batchTimeout = null;
    return;
  }

  const keysToInvalidate = Array.from(batchQueue);
  batchQueue.clear();
  batchTimeout = null;

  logger.log(`[Realtime] Batch invalidating ${keysToInvalidate.length} queries`);

  // Invalidar todas as keys acumuladas
  keysToInvalidate.forEach(keyString => {
    try {
      const queryKey = JSON.parse(keyString);
      batchQueryClient?.invalidateQueries({ queryKey });
    } catch (e) {
      logger.error('Error parsing query key:', keyString);
    }
  });
}

/**
 * Cria uma função de invalidação com debounce + batching
 * - Debounce: evita múltiplas invalidações da mesma key em sequência rápida
 * - Batching: agrupa múltiplas keys diferentes em uma única operação
 */
export function createBatchedInvalidator(queryClient: QueryClient) {
  batchQueryClient = queryClient;

  return (queryKey: QueryKey, delayMs: number = 300) => {
    const keyString = JSON.stringify(queryKey);
    
    // Cancelar debounce pendente anterior para a mesma query key
    if (pendingInvalidations.has(keyString)) {
      clearTimeout(pendingInvalidations.get(keyString));
    }
    
    // Agendar adição ao batch com debounce individual
    const timeoutId = setTimeout(() => {
      batchQueue.add(keyString);
      pendingInvalidations.delete(keyString);
      
      // Agendar processamento do batch se não houver um pendente
      if (!batchTimeout) {
        batchTimeout = setTimeout(processBatch, BATCH_DELAY);
      }
    }, delayMs);
    
    pendingInvalidations.set(keyString, timeoutId);
  };
}

/**
 * Alias para compatibilidade - usa o sistema de batching
 */
export const createDebouncedInvalidator = createBatchedInvalidator;

/**
 * Limpa todos os timeouts pendentes - usar no cleanup do useEffect
 */
export function clearPendingInvalidations() {
  // Limpar debounces individuais
  pendingInvalidations.forEach((timeout) => clearTimeout(timeout));
  pendingInvalidations.clear();
  
  // Limpar batch pendente
  if (batchTimeout) {
    clearTimeout(batchTimeout);
    batchTimeout = null;
  }
  batchQueue.clear();
}

/**
 * Delays configurados por tipo de tabela baseado na frequência esperada de mudanças
 */
export const DEBOUNCE_DELAYS = {
  // Alta frequência durante gameplay
  gameScores: 200,
  
  // Frequência média - ações do usuário
  sellItems: 300,
  businesses: 300,
  favorites: 300,
  comments: 300,
  
  // Frequência baixa - mudanças menos frequentes
  profiles: 500,
  drivers: 500,
  news: 500,
  
  // Muito raro - mudanças administrativas
  pharmacyShifts: 1000,
  busSchedules: 1000,
} as const;
