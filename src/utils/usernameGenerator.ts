/**
 * Remove acentos e caracteres especiais de uma string
 */
const removeAccents = (str: string): string => {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

/**
 * Gera um username válido a partir do nome completo
 * Regras:
 * - Remove acentos e caracteres especiais
 * - Converte para minúsculas
 * - Usa apenas primeiro nome OU combina primeiro + último nome
 * - Limita a 12 caracteres
 * - Garante mínimo de 3 caracteres
 * - Remove pontos no início e pontos consecutivos
 */
export const generateUsernameFromName = (fullName: string): string => {
  if (!fullName.trim()) return '';
  
  // Normalizar: remover acentos e converter para minúsculas
  let normalized = removeAccents(fullName.trim()).toLowerCase();
  
  // Dividir em palavras
  const words = normalized.split(/\s+/).filter(word => word.length > 0);
  
  if (words.length === 0) return '';
  
  let username = '';
  
  if (words.length === 1) {
    // Se for apenas uma palavra, usa ela
    username = words[0];
  } else {
    // Se tiver 2+ palavras, combina primeira + última com ponto
    const firstName = words[0];
    const lastName = words[words.length - 1];
    
    // Tenta combinar com ponto
    const combined = `${firstName}.${lastName}`;
    
    // Se a combinação ficar muito longa, usa apenas o primeiro nome
    if (combined.length > 12) {
      username = firstName;
    } else {
      username = combined;
    }
  }
  
  // Remove caracteres inválidos (mantém apenas a-z, 0-9, . e _)
  username = username.replace(/[^a-z0-9._]/g, '');
  
  // Remove pontos no início
  username = username.replace(/^\.+/, '');
  
  // Remove pontos consecutivos
  username = username.replace(/\.{2,}/g, '.');
  
  // Limita a 12 caracteres
  username = username.slice(0, 12);
  
  // Se ficar com menos de 3 caracteres, tenta adicionar mais do nome ou números
  if (username.length < 3) {
    // Tenta usar o nome completo sem espaços
    const fallback = normalized.replace(/[^a-z0-9]/g, '').slice(0, 12);
    
    if (fallback.length >= 3) {
      username = fallback;
    } else {
      // Se ainda não der, adiciona números aleatórios
      const randomSuffix = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      username = (username + randomSuffix).slice(0, 12);
    }
  }
  
  // Remove pontos no final
  username = username.replace(/\.+$/, '');
  
  return username;
};
