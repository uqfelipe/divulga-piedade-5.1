import { supabase } from '@/integrations/supabase/client';
import { imageCache } from './indexedDBCache';
import { logger } from './logger';

interface LogoutOptions {
  clearFavorites?: boolean;
  clearCart?: boolean;
  clearAllCaches?: boolean;
}

export async function cleanLogout(options: LogoutOptions = {}): Promise<void> {
  const {
    clearFavorites = false,
    clearCart = true,
    clearAllCaches = false,
  } = options;
  
  logger.info('[Logout] Starting clean logout process...');
  const startTime = performance.now();
  
  try {
    // 1. Invalidar sessão no servidor
    logger.info('[Logout] Invalidating server session...');
    await supabase.auth.signOut();
    
    // 2. Limpar cookies (Supabase gerencia automaticamente)
    logger.info('[Logout] Clearing cookies...');
    document.cookie.split(';').forEach(cookie => {
      const [name] = cookie.split('=');
      if (name.trim().startsWith('sb-')) {
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Strict; Secure`;
      }
    });
    
    // 3. Limpar sessionStorage completamente
    logger.info('[Logout] Clearing sessionStorage...');
    sessionStorage.clear();
    
    // 4. Limpar localStorage seletivamente (manter preferências)
    logger.info('[Logout] Clearing sensitive localStorage items...');
    const keysToKeep = ['divulga-theme'];
    
    // Preservar dados de login se "Lembrar meus dados" estiver ativado
    if (localStorage.getItem('rememberMe') === 'true') {
      keysToKeep.push('savedEmail', 'rememberMe');
    }
    
    Object.keys(localStorage).forEach(key => {
      if (!keysToKeep.includes(key)) {
        localStorage.removeItem(key);
      }
    });
    
    // 5. Limpar IndexedDB
    logger.info('[Logout] Clearing IndexedDB...');
    await imageCache.clear();
    
    // 6. Limpar Cache Storage (Service Worker) - opcional
    if (clearAllCaches && 'caches' in window) {
      logger.info('[Logout] Clearing Cache Storage...');
      const cacheNames = await caches.keys();
      const dynamicCaches = cacheNames.filter(name => name.includes('dynamic'));
      await Promise.all(dynamicCaches.map(name => caches.delete(name)));
    }
    
    const endTime = performance.now();
    logger.info(`[Logout] Clean logout completed in ${(endTime - startTime).toFixed(2)}ms`);
    
  } catch (error) {
    logger.error('[Logout] Error during logout:', error);
    // Continuar mesmo com erros para garantir logout
  }
}

// Função para auditoria de armazenamento
export async function getStorageUsage(): Promise<{
  localStorage: number;
  sessionStorage: number;
  indexedDB: number;
  cacheStorage: number;
  total: number;
}> {
  const usage = {
    localStorage: 0,
    sessionStorage: 0,
    indexedDB: 0,
    cacheStorage: 0,
    total: 0,
  };
  
  // LocalStorage
  usage.localStorage = JSON.stringify(localStorage).length;
  
  // SessionStorage
  usage.sessionStorage = JSON.stringify(sessionStorage).length;
  
  // IndexedDB
  try {
    await imageCache.init();
    usage.indexedDB = await imageCache.getTotalSize();
  } catch (error) {
    logger.error('Error measuring IndexedDB:', error);
  }
  
  // Cache Storage
  if ('caches' in window) {
    try {
      const cacheNames = await caches.keys();
      let totalCacheSize = 0;
      
      for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
          const response = await cache.match(request);
          if (response) {
            const blob = await response.blob();
            totalCacheSize += blob.size;
          }
        }
      }
      
      usage.cacheStorage = totalCacheSize;
    } catch (error) {
      logger.error('Error measuring Cache Storage:', error);
    }
  }
  
  usage.total = usage.localStorage + usage.sessionStorage + usage.indexedDB + usage.cacheStorage;
  
  return usage;
}

// Função de limpeza periódica (chamar em intervalos)
export async function periodicCleanup(): Promise<void> {
  logger.info('[Cleanup] Running periodic cleanup...');
  
  // Limpar IndexedDB expirado
  const deletedCount = await imageCache.cleanExpired();
  logger.info(`[Cleanup] Deleted ${deletedCount} expired IndexedDB entries`);
}
