import React, { useState, lazy, Suspense, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import OptimizedImage from '@/components/common/OptimizedImage';

// Lazy load PollDisplay since it contains recharts (~100KB)
const PollDisplay = lazy(() => import('./PollDisplay').then(m => ({ default: m.PollDisplay })));

interface PostCardContentProps {
  title: string;
  content: string;
  image?: string | null;
  onImageLoad: () => void;
  imageLoaded: boolean;
  hasPoll?: boolean;
  pollQuestion?: string;
  pollOptions?: string[];
  postId: string;
}

export const PostCardContent: React.FC<PostCardContentProps> = ({
  title,
  content,
  image,
  onImageLoad,
  hasPoll,
  pollQuestion,
  pollOptions,
  postId
}) => {
  const [imageError, setImageError] = useState(false);
  
  // Verificar se existe uma imagem válida (string não vazia e sem erro de carregamento)
  const hasValidImage = image && image.trim() !== '' && !imageError;

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  return (
    <>
      <div className="px-4 pb-4">
        <h2 className="font-medium text-base mb-2">{title}</h2>
        <p className="text-sm text-muted-foreground">{content}</p>
        
        {hasPoll && pollOptions && pollOptions.length > 0 && (
          <Suspense fallback={<Skeleton className="h-48 w-full rounded-lg mt-3" />}>
            <PollDisplay 
              postId={postId}
              question={pollQuestion || title}
              options={pollOptions}
            />
          </Suspense>
        )}
      </div>
      
      {hasValidImage && (
        <OptimizedImage
          src={image}
          alt={title}
          aspectRatio="video"
          type="card"
          clickable={true}
          onLoad={onImageLoad}
          onError={handleImageError}
        />
      )}
    </>
  );
};
