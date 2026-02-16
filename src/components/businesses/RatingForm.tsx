
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import RatingStars from './RatingStars';

interface RatingFormProps {
  initialRating: number;
  initialComment: string;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

const RatingForm: React.FC<RatingFormProps> = ({
  initialRating,
  initialComment,
  onSubmit,
  onCancel,
  isSubmitting
}) => {
  const [rating, setRating] = useState<number>(initialRating);
  const [comment, setComment] = useState<string>(initialComment);

  const handleRatingChange = (newRating: number) => {
    setRating(newRating);
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setComment(e.target.value);
  };

  const handleSubmit = () => {
    onSubmit(rating, comment);
  };

  return (
    <div className="bg-muted/50 p-4 rounded-lg space-y-3">
      <div>
        <p className="mb-2 text-sm font-medium">Sua avaliação</p>
        <RatingStars 
          rating={rating} 
          onChange={handleRatingChange} 
          readOnly={false} 
          size={28}
        />
      </div>
      
      <div>
        <p className="mb-2 text-sm font-medium">Comentário (opcional)</p>
        <Textarea
          value={comment}
          onChange={handleCommentChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
            }
          }}
          placeholder="Compartilhe sua experiência com este comércio..."
          autoComplete="off"
          tabIndex={0}
          className="resize-none pointer-events-auto cursor-text"
          rows={3}
        />
      </div>
      
      <div className="flex justify-end gap-2">
        <Button 
          variant="outline" 
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={isSubmitting || rating === 0}
        >
          {initialRating > 0 ? 'Atualizar' : 'Enviar'}
        </Button>
      </div>
    </div>
  );
};

export default RatingForm;
