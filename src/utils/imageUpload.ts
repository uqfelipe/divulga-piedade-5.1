import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { compressImage, compressionPresets, supportsWebP } from "./imageCompression";
import { logger } from "@/utils/logger";

type CompressionPreset = keyof typeof compressionPresets;

/**
 * Faz upload de uma imagem para o Supabase Storage com compressão automática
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
        console.warn('[Upload] Falha na compressão, usando arquivo original:', compressError);
      }
    }

    // Gera um nome único para o arquivo
    const fileExt = processedFile.name.split('.').pop();
    const fileName = `${userId || 'public'}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    // Faz o upload para o Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fileName, processedFile, {
        contentType: processedFile.type,
        cacheControl: '31536000', // Cache por 1 ano
      });
    
    if (uploadError) {
      throw uploadError;
    }
    
    // Obtém a URL pública da imagem
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);
    
    return data.publicUrl;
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

// Mantém compatibilidade com código antigo
export const uploadImageToImgBB = uploadImageToSupabase;
