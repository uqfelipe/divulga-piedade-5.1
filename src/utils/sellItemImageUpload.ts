import { uploadImagem } from '@/services/uploadImage';
import { logger } from '@/utils/logger';

/**
 * Faz upload de múltiplas imagens de anúncios de venda.
 * Usa o serviço unificado de upload (Supabase Storage).
 */
export const uploadSellItemImages = async (files: File[], userId?: string): Promise<string[]> => {
  try {
    const uploadPromises = files.map(async (file) => {
      try {
        const result = await uploadImagem(file, 'posts-images', userId, 'product');
        return result.url;
      } catch (error) {
        logger.error('Erro ao fazer upload de imagem:', error);
        throw error;
      }
    });

    return await Promise.all(uploadPromises);
  } catch (error) {
    logger.error('Erro ao processar imagens:', error);
    throw error;
  }
};
