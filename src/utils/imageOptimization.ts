
/**
 * Utility functions for image optimization
 */

/**
 * Converts an image URL to a WebP format if possible
 * Falls back to original URL if WebP is not available
 */
export const getOptimizedImageUrl = (url: string | null | undefined): string => {
  // Return empty string if URL is invalid
  if (!url || url.trim() === '') {
    return '';
  }
  
  // Check if it's already a WebP image
  if (url.endsWith('.webp')) {
    return url;
  }
  
  // For Supabase Storage, request WebP transformation
  if (url.includes('supabase.co/storage')) {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}format=webp&quality=85`;
  }
  
  // For images on Imgur, we can request WebP directly
  if (url.includes('imgur.com')) {
    return url.replace(/\.(jpg|jpeg|png)/, '.webp');
  }
  
  // For UI Avatars, add WebP parameter if supported
  if (url.includes('ui-avatars.com')) {
    return `${url}&format=webp`;
  }
  
  // Return original URL if no optimization is possible
  return url;
};

/**
 * Determines the appropriate sizes attribute for responsive images
 */
export const getResponsiveSizes = (type: 'avatar' | 'card' | 'banner' = 'card'): string => {
  switch (type) {
    case 'avatar':
      return '(max-width: 640px) 40px, 64px';
    case 'banner':
      return '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';
    case 'card':
    default:
      return '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';
  }
};

/**
 * Creates srcset for responsive images
 */
export const getSrcSet = (url: string, widths: number[] = [320, 640, 960, 1280]): string => {
  // Skip generation for external or dynamic images
  if (url.includes('ui-avatars.com') || url.includes('data:')) {
    return '';
  }
  
  return widths
    .map(width => `${url} ${width}w`)
    .join(', ');
};
