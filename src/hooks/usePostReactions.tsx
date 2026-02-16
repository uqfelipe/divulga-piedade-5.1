
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { reactions, ReactionType } from './reactions/types';
import { useFetchReactions } from './reactions/useFetchReactions';
import { useHandleReaction } from './reactions/useHandleReaction';
import { usePostReport } from './reactions/usePostReport';
import { useFetchReports } from './reactions/useFetchReports';

export { reactions, type ReactionType };

export const usePostReactions = (postId: string) => {
  const { user } = useAuth();
  const userId = user?.id;
  
  const { 
    selectedReaction, 
    setSelectedReaction,
    fetchReactions,
    reactionCounts,
    setReactionCounts
  } = useFetchReactions(postId, userId);
  
  const { handleReaction } = useHandleReaction(
    postId, 
    userId, 
    selectedReaction, 
    setSelectedReaction,
    reactionCounts,
    setReactionCounts
  );
  
  const { reportPost } = usePostReport(postId, userId);
  
  const { reportCount } = useFetchReports(postId);
  
  // Calculate total reactions
  const getTotalReactions = () => {
    return Object.values(reactionCounts).reduce((sum, count) => sum + count, 0);
  };
  
  return {
    reactions,
    selectedReaction,
    reactionCounts,
    handleReaction,
    reportPost,
    getTotalReactions,
    reportCount
  };
};
