import { toast } from "@/hooks/use-toast";
import { compressImage, compressionPresets, supportsWebP } from "./imageCompression";
import { logger } from "@/utils/logger";
import { uploadImagem } from "@/services/uploadImage";
import { supabase } from "@/integrations/supabase/client";

type CompressionPreset = keyof typeof compressionPresets;

/**
 * Faz upload de uma imagem com compressão automática.
 * Usa ImgBB para arquivos <= 30MB, Supabase Storage para arquivos maiores.
 * Fallback automático para Supabase caso o ImgBB falhe.
 */
export const uploadImageToSupabase = async (
  file: File,
  bucket: string = 'posts-images',
  userId?: string,
  preset: CompressionPreset = 'post'
): Promise<string> => {
  try {
    // Comprimir imagem antes do upload
    let processedFile = file;

    if (file.type.startsWith('image/')) {
      try {
        const options = supportsWebP()
          ? compressionPresets[preset]
          : { ...compressionPresets[preset], outputFormat: 'jpeg' as const };

        processedFile = await compressImage(file, options);
      } catch (compressError) {
        logger.warn('[Upload] Falha na compressão, usando arquivo original:', compressError);
      }
    }

    // Usar o serviço inteligente (ImgBB ou Supabase)
    const { url } = await uploadImagem(processedFile, bucket, userId);
    return url;
  } catch (error) {
    logger.error('Erro ao fazer upload da imagem:', error);
    toast({
      title: "Erro ao fazer upload da imagem",
      description: "Não foi possível enviar sua imagem, tente novamente.",
      variant: "destructive",
    });
    return '';
  }
};

/**
 * Mantida para compatibilidade retroativa — delega para uploadImageToSupabase.
 * @deprecated Use uploadImageToSupabase ou uploadImagem diretamente.
 */
export const uploadToSupabaseStorage = async (
  file: File,
  bucket: string,
  userId?: string
): Promise<string> => {
  const fileExt = file.name.split('.').pop();
  const folder = userId ? `${userId}/` : '';
  const fileName = `${folder}${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      contentType: file.type,
      cacheControl: '31536000',
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
  return data.publicUrl;
};
