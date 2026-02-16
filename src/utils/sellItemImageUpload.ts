import { supabase } from '@/integrations/supabase/client';
import { compressImage, compressionPresets, supportsWebP } from './imageCompression';
import { logger } from '@/utils/logger';

// Função para fazer upload de múltiplas imagens usando Supabase Storage com compressão
export const uploadSellItemImages = async (files: File[], userId?: string): Promise<string[]> => {
  try {
    const uploadPromises = files.map(async (file) => {
      try {
        // Comprimir imagem antes do upload
        const options = supportsWebP() 
          ? compressionPresets.product
          : { ...compressionPresets.product, outputFormat: 'jpeg' as const };
        
        const compressedFile = await compressImage(file, options);
        
        // Gera um nome único para o arquivo
        const fileExt = compressedFile.name.split('.').pop();
        const fileName = `${userId || 'public'}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        
        // Faz o upload para o Supabase Storage com cache headers
        const { error: uploadError } = await supabase.storage
          .from('posts-images')
          .upload(fileName, compressedFile, {
            contentType: compressedFile.type,
            cacheControl: '31536000', // Cache por 1 ano
          });
        
        if (uploadError) {
          throw uploadError;
        }
        
        // Obtém a URL pública da imagem
        const { data } = supabase.storage
          .from('posts-images')
          .getPublicUrl(fileName);
        
        return data.publicUrl;
      } catch (error) {
        logger.error('Erro ao fazer upload de imagem:', error);
        throw error;
      }
    });
    
    // Aguardar todos os uploads terminarem
    const uploadedUrls = await Promise.all(uploadPromises);
    return uploadedUrls;
  } catch (error) {
    logger.error('Erro ao processar imagens:', error);
    throw error;
  }
};
