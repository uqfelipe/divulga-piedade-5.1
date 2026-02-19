import { supabase } from '@/integrations/supabase/client';
import { logger } from './logger';

/**
 * Extrai o caminho do arquivo no storage a partir da URL pública do Supabase
 * Exemplo: https://projeto.supabase.co/storage/v1/object/public/sell-items-images/user123/file.jpg
 * Retorna: { bucket: 'sell-items-images', path: 'user123/file.jpg' }
 */
export const extractStoragePath = (url: string): { bucket: string; path: string } | null => {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    
    // Formato: /storage/v1/object/public/{bucket}/{path}
    const publicIndex = pathParts.indexOf('public');
    if (publicIndex === -1 || publicIndex >= pathParts.length - 2) {
      return null;
    }
    
    const bucket = pathParts[publicIndex + 1];
    const path = pathParts.slice(publicIndex + 2).join('/');
    
    return { bucket, path };
  } catch (error) {
    logger.error('Error extracting storage path:', error);
    return null;
  }
};

/**
 * Deleta uma ou múltiplas imagens do Supabase Storage
 */
export const deleteStorageImages = async (imageUrls: string | string[]): Promise<void> => {
  const urls = Array.isArray(imageUrls) ? imageUrls : [imageUrls];
  
  if (!urls || urls.length === 0) return;
  
  // Agrupar por bucket
  const bucketGroups: Record<string, string[]> = {};
  
  urls.forEach(url => {
    const pathInfo = extractStoragePath(url);
    if (pathInfo) {
      if (!bucketGroups[pathInfo.bucket]) {
        bucketGroups[pathInfo.bucket] = [];
      }
      bucketGroups[pathInfo.bucket].push(pathInfo.path);
    }
  });
  
  // Deletar por bucket
  const deletePromises = Object.entries(bucketGroups).map(async ([bucket, paths]) => {
    const { error } = await supabase.storage
      .from(bucket)
      .remove(paths);
    
    if (error) {
      logger.error(`Error deleting images from ${bucket}:`, error);
    } else {
      logger.log(`Successfully deleted ${paths.length} image(s) from ${bucket}`);
    }
  });
  
  await Promise.all(deletePromises);
};
