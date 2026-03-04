import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import { compressImage, compressionPresets, supportsWebP, stripExifData } from '@/utils/imageCompression';

const TAMANHO_MAXIMO_MB = 5;

const TIPOS_PERMITIDOS = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/avif',
];

export interface UploadResult {
  url: string;
  origem: 'supabase';
}

export type CompressionPreset = 'avatar' | 'cover' | 'post' | 'product' | 'thumbnail';

export function validarImagem(file: File): void {
  if (!file) {
    throw new Error('Nenhum arquivo selecionado');
  }

  if (!TIPOS_PERMITIDOS.includes(file.type)) {
    throw new Error(
      'Formato não permitido. Use JPG, PNG, GIF, WEBP ou AVIF'
    );
  }

  const tamanhoMB = file.size / 1024 / 1024;
  if (tamanhoMB > TAMANHO_MAXIMO_MB) {
    throw new Error(
      `Imagem muito grande. Máximo permitido: ${TAMANHO_MAXIMO_MB}MB`
    );
  }
}

async function comprimirImagem(file: File, preset: CompressionPreset): Promise<File> {
  if (!file.type.startsWith('image/')) return file;

  try {
    const options = supportsWebP()
      ? compressionPresets[preset]
      : { ...compressionPresets[preset], outputFormat: 'jpeg' as const };

    return await compressImage(file, options);
  } catch (error) {
    logger.warn('[Upload] Falha na compressão, usando arquivo original:', error);
    return file;
  }
}

async function uploadParaSupabase(
  file: File,
  bucket: string,
  userId?: string
): Promise<string> {
  const fileExt = file.name.split('.').pop() || 'webp';
  const folder = userId ? `${userId}/` : '';
  const nomeUnico = `${folder}${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 9)}.${fileExt}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(nomeUnico, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type,
    });

  if (error) throw new Error(`Supabase Storage erro: ${error.message}`);

  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(nomeUnico);

  return urlData.publicUrl;
}

/**
 * Faz upload de imagem com compressão opcional direto para Supabase Storage.
 *
 * @param file   Arquivo de imagem a ser enviado
 * @param bucket Bucket do Supabase Storage
 * @param userId ID do usuário (usado para organizar arquivos)
 * @param preset Preset de compressão ('avatar' | 'cover' | 'post' | 'product' | 'thumbnail')
 * @returns      { url: string, origem: 'supabase' }
 */
export async function uploadImagem(
  file: File,
  bucket: string = 'posts-images',
  userId?: string,
  preset?: CompressionPreset
): Promise<UploadResult> {
  // 1. Strip EXIF metadata first (geolocation, camera info, etc.)
  const sanitizedFile = await stripExifData(file);
  // 2. Apply compression preset if specified
  const processedFile = preset ? await comprimirImagem(sanitizedFile, preset) : sanitizedFile;
  const url = await uploadParaSupabase(processedFile, bucket, userId);
  return { url, origem: 'supabase' };
}
