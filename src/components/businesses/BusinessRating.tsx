
import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useBusinessRating } from '@/hooks/useBusinessRating';
import { submitRating, getBusinessAverageRating } from '@/utils/ratingActions';
import RatingSummary from './RatingSummary';
import RatingForm from './RatingForm';
import { logger } from '@/utils/logger';

export interface BusinessRatingRef {
  enterEditMode: () => void;
}

interface BusinessRatingProps {
  businessId: number;
  onRatingUpdate?: (newRating: number) => void;
  className?: string;
}

const BusinessRating = forwardRef<BusinessRatingRef, BusinessRatingProps>(({
  businessId, 
  onRatingUpdate,
  className 
}, ref) => {
  const { 
    userRating, 
    averageRating, 
    ratingsCount, 
    setUserRating,
    setAverageRating,
    setRatingsCount
  } = useBusinessRating(businessId);
  
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [newRating, setNewRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const { user } = useAuth();
  const { toast } = useToast();

  // Expose enterEditMode function to parent via ref
  useImperativeHandle(ref, () => ({
    enterEditMode: () => {
      if (!userRating) {
        setNewRating(0);
        setComment('');
      }
      setIsEditMode(true);
    }
  }));

  // Initialize form values when userRating changes
  React.useEffect(() => {
    if (userRating) {
      setNewRating(userRating.rating);
      setComment(userRating.comment || '');
    }
  }, [userRating]);

  const handleEditClick = () => {
    if (!userRating) {
      setNewRating(0);
      setComment('');
    }
    setIsEditMode(true);
  };

  const handleCancelEdit = () => {
    if (userRating) {
      setNewRating(userRating.rating);
      setComment(userRating.comment || '');
    } else {
      setNewRating(0);
      setComment('');
    }
    setIsEditMode(false);
  };

  const handleSubmitRating = async (rating: number, commentText: string) => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para avaliar um comércio.",
        variant: "destructive",
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: "Avaliação necessária",
        description: "Por favor, selecione uma classificação de 1 a 5 estrelas.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await submitRating({
        businessId,
        userId: user.id,
        rating,
        comment: commentText || null,
        userRatingId: userRating?.id
      });

      // Update the user rating in the state
      if (userRating) {
        setUserRating({
          id: userRating.id,
          rating,
          comment: commentText || null
        });
        
        toast({
          title: "Avaliação atualizada",
          description: "Sua avaliação foi atualizada com sucesso.",
        });
      } else {
        // For new ratings, we'd need to refetch to get the ID
        // For simplicity, we're just updating the display values here
        toast({
          title: "Avaliação enviada",
          description: "Obrigado por avaliar este comércio.",
        });
        
        // Increment ratings count for new ratings
        setRatingsCount(prev => prev + 1);
      }
      
      // Get the updated average rating
      const newAverage = await getBusinessAverageRating(businessId);
      setAverageRating(newAverage);
      
      if (onRatingUpdate) {
        onRatingUpdate(newAverage);
      }
      
      setIsEditMode(false);
    } catch (error: any) {
      logger.error('Error submitting rating:', error);
      toast({
        title: "Erro ao enviar avaliação",
        description: error.message || "Ocorreu um erro ao enviar sua avaliação.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="business-rating-form" className={cn("space-y-4", className)}>
      <RatingSummary
        averageRating={averageRating}
        ratingsCount={ratingsCount}
        showEditButton={!!user && !isEditMode}
        onEditClick={handleEditClick}
      />

      {isEditMode && (
        <RatingForm
          initialRating={newRating}
          initialComment={comment}
          onSubmit={handleSubmitRating}
          onCancel={handleCancelEdit}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
});

BusinessRating.displayName = 'BusinessRating';

export default BusinessRating;
