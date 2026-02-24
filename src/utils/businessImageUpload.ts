import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { logger } from "./logger";
import { uploadImagem } from "@/services/uploadImage";

/**
 * Faz upload de uma imagem local para o Storage com compressão e retorna a URL.
 * Usa ImgBB para arquivos <= 30MB, Supabase Storage para arquivos maiores.
 */
export const uploadBusinessImageFromAsset = async (
  imagePath: string,
  businessId: number,
  type: 'avatar' | 'cover'
): Promise<string> => {
  try {
    // Busca a imagem local
    const response = await fetch(imagePath);
    const blob = await response.blob();

    // Criar File a partir do blob
    const file = new File([blob], `image.${type === 'avatar' ? 'png' : 'jpg'}`, { type: blob.type });

    logger.log(`Uploading ${type} for business ${businessId}`);

    // Usar o serviço inteligente com compressão integrada
    const { url } = await uploadImagem(file, 'business-images', `${businessId}`, type);

    logger.log(`Upload successful:`, url);
    return url;
  } catch (error) {
    logger.error('Erro ao fazer upload da imagem:', error);
    toast({
      title: "Erro ao fazer upload da imagem",
      description: "Não foi possível enviar a imagem, tente novamente.",
      variant: "destructive",
    });
    return '';
  }
};

/**
 * Atualiza o avatar ou capa do comércio usando a Edge Function admin
 */
export const updateBusinessImage = async (
  businessId: number,
  imageUrl: string,
  type: 'avatar' | 'cover',
  setOwnerToUserId?: string
): Promise<boolean> => {
  try {
    const updateData: any = { businessId };

    if (type === 'avatar') {
      updateData.avatarUrl = imageUrl;
    } else {
      updateData.coverUrl = imageUrl;
    }

    if (setOwnerToUserId) {
      updateData.setOwnerToUserId = setOwnerToUserId;
    }

    const { error } = await supabase.functions.invoke('admin-update-business-images', {
      body: updateData
    });

    if (error) throw error;

    return true;
  } catch (error) {
    logger.error('Erro ao atualizar imagem do comércio:', error);
    toast({
      title: "Erro ao atualizar imagem",
      description: "Não foi possível atualizar a imagem do comércio.",
      variant: "destructive",
    });
    return false;
  }
};
