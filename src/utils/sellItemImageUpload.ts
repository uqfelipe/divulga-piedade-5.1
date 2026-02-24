import { compressImage, compressionPresets, supportsWebP } from './imageCompression';
import { logger } from '@/utils/logger';
import { supabase } from '@/integrations/supabase/client';

const SUPABASE_PROJECT_ID = import.meta.env.VITE_SUPABASE_PROJECT_ID;

/**
 * Tenta fazer upload da imagem via Edge Function imgbb-upload (ImgBB server-side).
 * Retorna a URL do ImgBB ou null em caso de falha.
 */
async function uploadParaImgBBViaEdgeFunction(file: File): Promise<string | null> {
  try {
    // With Third-Party Auth, the Auth0 JWT is auto-injected by the Supabase client
    const getToken = (window as any).__getAuth0Token;
    const token = typeof getToken === 'function' ? await getToken() : null;
    if (!token) {
      logger.warn('[Upload] Sem sessão Auth0 ativa, pulando ImgBB');
      return null;
    }

    const formData = new FormData();
    formData.append('image', file);

    const functionUrl = `https://${SUPABASE_PROJECT_ID}.supabase.co/functions/v1/imgbb-upload`;

    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (data.success && data.url) {
      logger.log('[Upload] Upload realizado via ImgBB ✅', data.url);
      return data.url as string;
    }

    logger.warn('[Upload] Edge Function ImgBB retornou falha:', data.error);
    return null;
  } catch (err) {
    logger.warn('[Upload] Erro ao chamar Edge Function ImgBB:', err);
    return null;
  }
}

/**
 * Fallback: upload direto para Supabase Storage.
 */
async function uploadParaSupabase(file: File, userId?: string): Promise<string> {
  const fileExt = file.name.split('.').pop() || 'webp';
  const folder = userId ? `${userId}/` : '';
  const nomeUnico = `${folder}${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

  const { error } = await supabase.storage
    .from('posts-images')
    .upload(nomeUnico, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type,
    });

  if (error) throw new Error(`Supabase Storage erro: ${error.message}`);

  const { data: urlData } = supabase.storage.from('posts-images').getPublicUrl(nomeUnico);
  return urlData.publicUrl;
}

/**
 * Faz upload de múltiplas imagens de anúncios de venda.
 * Tenta ImgBB via Edge Function primeiro; fallback automático para Supabase Storage.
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

        // Tentar ImgBB via Edge Function
        const imgbbUrl = await uploadParaImgBBViaEdgeFunction(compressedFile);
        if (imgbbUrl) return imgbbUrl;

        // Fallback: Supabase Storage
        logger.warn('[Upload] Usando Supabase Storage como fallback');
        return await uploadParaSupabase(compressedFile, userId);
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
