import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReviewLikes } from '@/hooks/useReviewLikes';
import { cn } from '@/lib/utils';

interface ReviewLikeButtonProps {
  businessId: number;
  reviewId: string;
}

export function ReviewLikeButton({ businessId, reviewId }: ReviewLikeButtonProps) {
  const { likesCount, dislikesCount, userReaction, toggleReaction, isLoading } = useReviewLikes(businessId, reviewId);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => toggleReaction('like')}
        disabled={isLoading}
        className={cn(
          'gap-1.5 text-muted-foreground hover:text-green-600 transition-colors',
          userReaction === 'like' && 'text-green-600'
        )}
      >
        <ThumbsUp
          className={cn(
            'h-4 w-4 transition-all',
            userReaction === 'like' && 'fill-green-600'
          )}
        />
        <span className="text-sm font-medium">
          {likesCount > 0 && likesCount}
        </span>
      </Button>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={() => toggleReaction('dislike')}
        disabled={isLoading}
        className={cn(
          'gap-1.5 text-muted-foreground hover:text-red-600 transition-colors',
          userReaction === 'dislike' && 'text-red-600'
        )}
      >
        <ThumbsDown
          className={cn(
            'h-4 w-4 transition-all',
            userReaction === 'dislike' && 'fill-red-600'
          )}
        />
        <span className="text-sm font-medium">
          {dislikesCount > 0 && dislikesCount}
        </span>
      </Button>
    </div>
  );
}
