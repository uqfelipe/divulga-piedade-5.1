import React, { useState, memo, useRef, useEffect, useCallback } from 'react';
import { getOptimizedImageUrl, getResponsiveSizes, getSrcSet } from '@/utils/imageOptimization';
import ImageLightbox from './ImageLightbox';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'custom';
  width?: number;
  height?: number;
  type?: 'avatar' | 'card' | 'banner';
  clickable?: boolean;
  priority?: boolean;
  fallbackSrc?: string;
  onError?: () => void;
  onLoad?: () => void;
}

const OptimizedImage: React.FC<OptimizedImageProps> = memo(({
  src,
  alt,
  className = '',
  containerClassName = '',
  aspectRatio = 'custom',
  width,
  height,
  type = 'card',
  clickable = true,
  priority = false,
  fallbackSrc = '/placeholder.svg',
  onError,
  onLoad,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const imgRef = useRef<HTMLDivElement>(null);
  
  const optimizedSrc = getOptimizedImageUrl(hasError ? fallbackSrc : src);
  const srcSet = getSrcSet(optimizedSrc);
  const sizes = getResponsiveSizes(type);

  // Intersection Observer for non-priority images
  useEffect(() => {
    if (priority) return;
    
    const element = imgRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.unobserve(element);
        }
      },
      { rootMargin: '100px', threshold: 0.01 }
    );

    observer.observe(element);
    return () => observer.unobserve(element);
  }, [priority]);

  const handleLoad = useCallback(() => {
    setImageLoaded(true);
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback(() => {
    if (!hasError) {
      setHasError(true);
      onError?.();
    }
  }, [hasError, onError]);

  const handleClick = useCallback(() => {
    if (clickable && !hasError) {
      setIsImageModalOpen(true);
    }
  }, [clickable, hasError]);

  // Define aspect ratio classes
  const aspectRatioClass = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    custom: '',
  }[aspectRatio];

  return (
    <>
      <div 
        ref={imgRef}
        className={`relative overflow-hidden ${aspectRatioClass} ${containerClassName}`}
        onClick={handleClick}
      >
        {/* Shimmer skeleton placeholder */}
        {!imageLoaded && (
          <div className="absolute inset-0 image-skeleton" />
        )}
        
        {isInView ? (
          <img 
            src={optimizedSrc}
            alt={alt}
            width={width}
            height={height}
            srcSet={srcSet || undefined}
            sizes={sizes}
            className={`w-full h-full object-cover transition-opacity duration-300 ease-out ${imageLoaded ? 'opacity-100' : 'opacity-0'} ${clickable && !hasError ? 'cursor-pointer' : ''} ${className}`}
            onLoad={handleLoad}
            onError={handleError}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            // eslint-disable-next-line react/no-unknown-property
            {...{ fetchpriority: priority ? 'high' : 'auto' } as React.ImgHTMLAttributes<HTMLImageElement>}
          />
        ) : (
          <div className="absolute inset-0 image-skeleton" />
        )}
      </div>
      
      {clickable && isImageModalOpen && !hasError && (
        <ImageLightbox
          images={[optimizedSrc]}
          initialIndex={0}
          alt={alt}
          isOpen={isImageModalOpen}
          onClose={() => setIsImageModalOpen(false)}
        />
      )}
    </>
  );
});

OptimizedImage.displayName = 'OptimizedImage';

export default OptimizedImage;
