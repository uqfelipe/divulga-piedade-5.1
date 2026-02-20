import { compressImage, compressionPresets, supportsWebP } from './imageCompression';
import { logger } from '@/utils/logger';
import { uploadImagem } from '@/services/uploadImage';

/**
 * Faz upload de múltiplas imagens de anúncios de venda.
 * Usa ImgBB para arquivos <= 30MB, Supabase Storage para arquivos maiores.
 * Fallback automático para Supabase caso o ImgBB falhe.
 */
export const uploadSellItemImages = async (files: File[], userId?: string): Promise<string[]> => {
  try {
    const uploadPromises = files.map(async (file) => {
      try {
        // Comprimir imagem antes do upload
        const options = supportsWebP()
          ? compressionPresets.product
          : { ...compressionPresets.product, outputFormat: 'jpeg' as const };

        const compressedFile = await compressImage(file, options);

        // Usar o serviço inteligente (ImgBB ou Supabase)
        const { url } = await uploadImagem(compressedFile, 'posts-images', userId);
        return url;
      } catch (error) {
        logger.error('Erro ao fazer upload de imagem:', error);
        throw error;
      }
    });

    const uploadedUrls = await Promise.all(uploadPromises);
    return uploadedUrls;
  } catch (error) {
    logger.error('Erro ao processar imagens:', error);
    throw error;
  }
};
