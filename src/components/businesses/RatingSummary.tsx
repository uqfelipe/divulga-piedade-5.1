
import React from 'react';
import { Button } from '@/components/ui/button';
import RatingStars from './RatingStars';

interface RatingSummaryProps {
  averageRating: number;
  ratingsCount: number;
  showEditButton: boolean;
  onEditClick: () => void;
  className?: string;
}

const RatingSummary: React.FC<RatingSummaryProps> = ({ 
  averageRating, 
  ratingsCount, 
  showEditButton, 
  onEditClick,
  className 
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${className}`}>
      <div>
        <div className="flex items-center gap-2">
          <RatingStars rating={averageRating} size={24} />
          <span className="font-medium">{averageRating.toFixed(1)}</span>
          <span className="text-sm text-muted-foreground">
            ({ratingsCount} {ratingsCount === 1 ? 'avaliação' : 'avaliações'})
          </span>
        </div>
      </div>
      
      {showEditButton && (
        <Button 
          variant="outline" 
          size="sm"
          onClick={onEditClick}
        >
          Avaliar
        </Button>
      )}
    </div>
  );
};

export default RatingSummary;
