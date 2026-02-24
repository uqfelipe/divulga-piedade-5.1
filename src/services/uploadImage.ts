import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import { compressImage, compressionPresets, supportsWebP } from '@/utils/imageCompression';

const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;
const LIMITE_IMGBB_MB = 30;
const TAMANHO_MAXIMO_MB = 100;

const TIPOS_PERMITIDOS = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/avif',
];

export interface UploadResult {
  url: string;
  origem: 'imgbb' | 'supabase';
}

export type CompressionPreset = 'avatar' | 'cover' | 'post' | 'product' | 'thumbnail';

// ─── VALIDAÇÃO ──────────────────────────────────────────────────────────────
export function validarImagem(file: File): void {
  if (!file) {
    throw new Error('Nenhum arquivo selecionado');
  }

  if (!TIPOS_PERMITIDOS.includes(file.type)) {
    throw new Error(
      'Formato não permitido. Use JPG, PNG, GIF, WEBP, SVG ou AVIF'
    );
  }

  const tamanhoMB = file.size / 1024 / 1024;
  if (tamanhoMB > TAMANHO_MAXIMO_MB) {
    throw new Error(
      `Imagem muito grande. Máximo permitido: ${TAMANHO_MAXIMO_MB}MB`
    );
  }
}

// ─── COMPRESSÃO ─────────────────────────────────────────────────────────────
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

// ─── UPLOAD VIA IMGBB ────────────────────────────────────────────────────────
async function uploadParaImgBB(file: File): Promise<string> {
  if (!IMGBB_API_KEY) {
    throw new Error('Chave ImgBB não configurada');
  }

  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(`ImgBB retornou status ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error('ImgBB retornou sucesso falso');
  }

  return data.data.url as string;
}

// ─── UPLOAD VIA SUPABASE STORAGE ────────────────────────────────────────────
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

// ─── FUNÇÃO PRINCIPAL EXPORTADA ──────────────────────────────────────────────
/**
 * Faz upload inteligente de imagem com compressão opcional:
 * - Se `preset` for fornecido, comprime a imagem antes do upload
 * - Arquivo <= 30MB → tenta ImgBB, com fallback automático para Supabase
 * - Arquivo > 30MB  → vai direto para Supabase Storage
 *
 * @param file   Arquivo de imagem a ser enviado
 * @param bucket Bucket do Supabase Storage (usado como fallback ou para arquivos grandes)
 * @param userId ID do usuário (usado para organizar arquivos no Supabase)
 * @param preset Preset de compressão ('avatar' | 'cover' | 'post' | 'product' | 'thumbnail')
 * @returns      { url: string, origem: 'imgbb' | 'supabase' }
 */
export async function uploadImagem(
  file: File,
  bucket: string = 'posts-images',
  userId?: string,
  preset?: CompressionPreset
): Promise<UploadResult> {
  // Comprimir se preset fornecido
  const processedFile = preset ? await comprimirImagem(file, preset) : file;

  const tamanhoMB = processedFile.size / 1024 / 1024;

  // Arquivo grande → direto para Supabase
  if (tamanhoMB > LIMITE_IMGBB_MB) {
    logger.log(
      `[Upload] Arquivo grande (${tamanhoMB.toFixed(1)}MB) → usando Supabase Storage diretamente`
    );
    const url = await uploadParaSupabase(processedFile, bucket, userId);
    return { url, origem: 'supabase' };
  }

  // Arquivo pequeno → tenta ImgBB primeiro
  if (IMGBB_API_KEY) {
    try {
      const url = await uploadParaImgBB(processedFile);
      logger.log('[Upload] Upload realizado via ImgBB ✅');
      return { url, origem: 'imgbb' };
    } catch (erroImgBB) {
      logger.warn(
        '[Upload] ImgBB indisponível, usando Supabase como fallback:',
        erroImgBB
      );
    }
  } else {
    logger.warn(
      '[Upload] VITE_IMGBB_API_KEY não definida → usando Supabase diretamente'
    );
  }

  // Fallback: Supabase Storage
  const url = await uploadParaSupabase(processedFile, bucket, userId);
  return { url, origem: 'supabase' };
}
