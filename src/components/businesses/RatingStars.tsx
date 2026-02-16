
import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingStarsProps {
  rating: number;
  size?: number;
  onChange?: (rating: number) => void;
  readOnly?: boolean;
  className?: string;
}

const RatingStars: React.FC<RatingStarsProps> = ({ 
  rating, 
  size = 20, 
  onChange, 
  readOnly = true,
  className
}) => {
  const [hoverRating, setHoverRating] = React.useState<number | null>(null);
  
  const handleStarClick = (index: number) => {
    if (readOnly || !onChange) return;
    onChange(index);
  };
  
  const handleStarHover = (index: number) => {
    if (readOnly) return;
    setHoverRating(index);
  };
  
  const handleMouseLeave = () => {
    if (readOnly) return;
    setHoverRating(null);
  };
  
  return (
    <div 
      className={cn("flex items-center", className)}
      onMouseLeave={handleMouseLeave}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const displayRating = hoverRating !== null ? hoverRating : rating;
        const filled = star <= displayRating;
        
        return (
          <Star 
            key={star}
            size={size}
            className={cn(
              "transition-colors duration-150",
              filled ? "fill-yellow-400 text-yellow-400" : "text-gray-300",
              !readOnly && "cursor-pointer"
            )}
            onClick={() => handleStarClick(star)}
            onMouseEnter={() => handleStarHover(star)}
          />
        );
      })}
    </div>
  );
};

export default RatingStars;
