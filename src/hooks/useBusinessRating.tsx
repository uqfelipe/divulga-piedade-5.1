import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import type { BusinessRatings } from '@/types/business';

interface UserRating {
  id: string;
  rating: number;
  comment: string | null;
}

export function useBusinessRating(businessId: number) {
  const [userRating, setUserRating] = useState<UserRating | null>(null);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [ratingsCount, setRatingsCount] = useState<number>(0);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const { user } = useAuth();

  const refreshRatings = () => {
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    const fetchRatings = async () => {
      try {
        // Fetch business ratings from JSONB field
        const { data: businessData, error: businessError } = await supabase
          .from('business_profiles')
          .select('ratings')
          .eq('business_id', businessId)
          .single();

        if (businessError) {
          logger.error('Error fetching business ratings:', businessError);
          return;
        }

        if (businessData?.ratings) {
          const ratings = businessData.ratings as unknown as BusinessRatings;
          
          // Set average rating and count
          setAverageRating(ratings.average ?? 0);
          setRatingsCount(ratings.count ?? 0);

          // Find user's rating if logged in
          if (user && ratings.reviews) {
            const userReview = ratings.reviews.find(review => review.user_id === user.id);
            if (userReview) {
              setUserRating({
                id: userReview.id,
                rating: userReview.rating,
                comment: userReview.comment
              });
            }
          }
        }
      } catch (error) {
        logger.error('Error in fetchRatings:', error);
      }
    };

    fetchRatings();
  }, [businessId, user, refreshKey]);

  return {
    userRating,
    averageRating,
    ratingsCount,
    setUserRating,
    setAverageRating,
    setRatingsCount,
    refreshRatings
  };
}
