
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ReactionType, reactions } from './types';
import { logger } from '@/utils/logger';

// Define a type for the count data returned from Supabase
interface ReactionCountData {
  reaction_type: string;
  count: number;
}

export const useFetchReactions = (postId: string, userId: string | undefined) => {
  const [reactionCounts, setReactionCounts] = useState<{[key: string]: number}>({});
  const [selectedReaction, setSelectedReaction] = useState<ReactionType | null>(null);
  
  useEffect(() => {
    if (postId) {
      fetchReactions();
      
      // Set up real-time subscription for reaction changes
      const channel = supabase
        .channel('public:post_reactions')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'post_reactions',
          filter: `post_id=eq.${postId}`
        }, () => {
          // When any change happens to reactions for this post, refresh the counts
          fetchReactions();
        })
        .subscribe();
        
      // Clean up subscription when component unmounts
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [postId, userId]);
  
  const fetchReactions = async () => {
    try {
      // Fetch reaction counts by making a simpler query
      // and then manually counting the results
      const { data: reactionsData, error: reactionsError } = await supabase
        .from('post_reactions')
        .select('reaction_type')
        .eq('post_id', postId);
      
      if (reactionsError) throw reactionsError;
      
      // Process the counts by grouping manually
      const counts: {[key: string]: number} = {};
      if (reactionsData && reactionsData.length > 0) {
        reactionsData.forEach(item => {
          if (item.reaction_type) {
            if (!counts[item.reaction_type]) {
              counts[item.reaction_type] = 0;
            }
            counts[item.reaction_type] += 1;
          }
        });
      }
      
      setReactionCounts(counts);
      
      // Check if user has reacted
      if (userId) {
        const { data: userReaction, error: userReactionError } = await supabase
          .from('post_reactions')
          .select('reaction_type')
          .eq('post_id', postId)
          .eq('user_id', userId)
          .single();
        
        if (userReactionError && userReactionError.code !== 'PGRST116') throw userReactionError;
        
        if (userReaction) {
          const foundReaction = reactions.find(r => r.label === userReaction.reaction_type);
          if (foundReaction) {
            setSelectedReaction(foundReaction);
          }
        }
      }
    } catch (error) {
      logger.error('Error fetching reactions:', error);
    }
  };
  
  return {
    reactionCounts,
    setReactionCounts,
    selectedReaction,
    setSelectedReaction,
    fetchReactions
  };
};
