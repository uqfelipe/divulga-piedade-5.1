import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { logger } from '@/utils/logger';

export function useReviewLikes(businessId: number, reviewId: string) {
  const { user } = useAuth();
  const [likesCount, setLikesCount] = useState(0);
  const [dislikesCount, setDislikesCount] = useState(0);
  const [userReaction, setUserReaction] = useState<'like' | 'dislike' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch likes/dislikes counts and user reaction status
  useEffect(() => {
    const fetchReactions = async () => {
      try {
        // Get likes count
        const { count: likesCountData, error: likesError } = await supabase
          .from('review_likes')
          .select('*', { count: 'exact', head: true })
          .eq('business_id', businessId)
          .eq('review_id', reviewId)
          .eq('reaction_type', 'like');

        if (likesError) throw likesError;
        setLikesCount(likesCountData || 0);

        // Get dislikes count
        const { count: dislikesCountData, error: dislikesError } = await supabase
          .from('review_likes')
          .select('*', { count: 'exact', head: true })
          .eq('business_id', businessId)
          .eq('review_id', reviewId)
          .eq('reaction_type', 'dislike');

        if (dislikesError) throw dislikesError;
        setDislikesCount(dislikesCountData || 0);

        // Check if current user has reacted
        if (user) {
          const { data, error: userReactionError } = await supabase
            .from('review_likes')
            .select('reaction_type')
            .eq('business_id', businessId)
            .eq('review_id', reviewId)
            .eq('user_id', user.id)
            .maybeSingle();

          if (userReactionError) throw userReactionError;
          setUserReaction(data ? (data.reaction_type as 'like' | 'dislike') : null);
        }
      } catch (error) {
        logger.error('Error fetching review reactions:', error);
      }
    };

    fetchReactions();

    // Subscribe to realtime changes
    const channel = supabase
      .channel(`review_likes:${businessId}:${reviewId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'review_likes',
          filter: `business_id=eq.${businessId}`,
        },
        (payload) => {
          if (payload.new && (payload.new as any).review_id === reviewId) {
            fetchReactions();
          } else if (payload.old && (payload.old as any).review_id === reviewId) {
            fetchReactions();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [businessId, reviewId, user]);

  const toggleReaction = async (reactionType: 'like' | 'dislike') => {
    if (!user) {
      toast.error('Você precisa estar logado para reagir às avaliações');
      return;
    }

    setIsLoading(true);

    try {
      if (userReaction === reactionType) {
        // Remove reaction if clicking the same button
        const { error } = await supabase
          .from('review_likes')
          .delete()
          .eq('business_id', businessId)
          .eq('review_id', reviewId)
          .eq('user_id', user.id)
          .eq('reaction_type', reactionType);

        if (error) throw error;

        setUserReaction(null);
        if (reactionType === 'like') {
          setLikesCount((prev) => Math.max(0, prev - 1));
        } else {
          setDislikesCount((prev) => Math.max(0, prev - 1));
        }
      } else {
        // Remove old reaction if exists
        if (userReaction) {
          await supabase
            .from('review_likes')
            .delete()
            .eq('business_id', businessId)
            .eq('review_id', reviewId)
            .eq('user_id', user.id)
            .eq('reaction_type', userReaction);

          if (userReaction === 'like') {
            setLikesCount((prev) => Math.max(0, prev - 1));
          } else {
            setDislikesCount((prev) => Math.max(0, prev - 1));
          }
        }

        // Add new reaction
        const { error } = await supabase
          .from('review_likes')
          .insert({
            business_id: businessId,
            review_id: reviewId,
            user_id: user.id,
            reaction_type: reactionType,
          });

        if (error) throw error;

        setUserReaction(reactionType);
        if (reactionType === 'like') {
          setLikesCount((prev) => prev + 1);
        } else {
          setDislikesCount((prev) => prev + 1);
        }
      }
    } catch (error: any) {
      logger.error('Error toggling reaction:', error);
      toast.error('Erro ao reagir à avaliação');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    likesCount,
    dislikesCount,
    userReaction,
    toggleReaction,
    isLoading,
  };
}
