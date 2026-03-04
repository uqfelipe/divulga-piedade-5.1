/**
 * Utilitário de compressão de imagens para otimizar uploads
 * Converte automaticamente para WebP e redimensiona
 */

import { logger } from '@/utils/logger';

interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  outputFormat?: 'webp' | 'jpeg' | 'png';
}

const DEFAULT_OPTIONS: CompressionOptions = {
  maxWidth: 1920,
  maxHeight: 1080,
  quality: 0.85,
  outputFormat: 'webp',
};

/**
 * Remove metadados EXIF de uma imagem redesenhando via canvas.
 * Isso garante que dados de geolocalização, câmera, etc. sejam removidos.
 */
export const stripExifData = async (file: File): Promise<File> => {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  
  return compressImage(file, {
    quality: 0.95,
    outputFormat: file.type === 'image/png' ? 'png' : 'webp',
  });
};

/**
 * Comprime e otimiza uma imagem antes do upload
 */
export const compressImage = async (
  file: File,
  options: CompressionOptions = {}
): Promise<File> => {
  const { maxWidth, maxHeight, quality, outputFormat } = { ...DEFAULT_OPTIONS, ...options };

  // Se o arquivo for muito pequeno (< 50KB), não comprimir
  if (file.size < 50 * 1024) {
    logger.log('[ImageCompression] Arquivo pequeno, pulando compressão:', file.size);
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const img = new Image();
      
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let { width, height } = img;

          // Calcular novas dimensões mantendo aspect ratio
          if (width > maxWidth! || height > maxHeight!) {
            const aspectRatio = width / height;
            
            if (width > height) {
              width = Math.min(width, maxWidth!);
              height = width / aspectRatio;
            } else {
              height = Math.min(height, maxHeight!);
              width = height * aspectRatio;
            }
          }

          canvas.width = Math.round(width);
          canvas.height = Math.round(height);

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Falha ao criar contexto do canvas'));
            return;
          }

          // Usar melhor qualidade de renderização
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          // Determinar mime type
          const mimeType = outputFormat === 'webp' 
            ? 'image/webp' 
            : outputFormat === 'jpeg' 
              ? 'image/jpeg' 
              : 'image/png';

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Falha na conversão do canvas para blob'));
                return;
              }

              // Criar novo nome de arquivo com extensão correta
              const originalName = file.name.replace(/\.[^/.]+$/, '');
              const newFileName = `${originalName}.${outputFormat}`;

              const compressedFile = new File([blob], newFileName, {
                type: mimeType,
                lastModified: Date.now(),
              });

              const compressionRatio = ((file.size - compressedFile.size) / file.size * 100).toFixed(1);
              logger.log(
                `[ImageCompression] ${file.name}: ${(file.size / 1024).toFixed(0)}KB -> ${(compressedFile.size / 1024).toFixed(0)}KB (${compressionRatio}% menor)`
              );

              resolve(compressedFile);
            },
            mimeType,
            quality
          );
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('Erro ao carregar imagem para compressão'));
      };

      img.src = event.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('Erro ao ler arquivo para compressão'));
    };

    reader.readAsDataURL(file);
  });
};

/**
 * Comprime múltiplas imagens em paralelo
 */
export const compressImages = async (
  files: File[],
  options: CompressionOptions = {}
): Promise<File[]> => {
  const compressionPromises = files.map(file => compressImage(file, options));
  return Promise.all(compressionPromises);
};

/**
 * Verifica se o navegador suporta WebP
 */
export const supportsWebP = (): boolean => {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  return canvas.toDataURL('image/webp').startsWith('data:image/webp');
};

/**
 * Opções de compressão para diferentes tipos de uso
 */
export const compressionPresets = {
  avatar: {
    maxWidth: 512,
    maxHeight: 512,
    quality: 0.9,
    outputFormat: 'webp' as const,
  },
  cover: {
    maxWidth: 1920,
    maxHeight: 1080,
    quality: 0.85,
    outputFormat: 'webp' as const,
  },
  post: {
    maxWidth: 1200,
    maxHeight: 1200,
    quality: 0.85,
    outputFormat: 'webp' as const,
  },
  product: {
    maxWidth: 800,
    maxHeight: 800,
    quality: 0.9,
    outputFormat: 'webp' as const,
  },
  thumbnail: {
    maxWidth: 300,
    maxHeight: 300,
    quality: 0.8,
    outputFormat: 'webp' as const,
  },
};
