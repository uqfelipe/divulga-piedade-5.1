
import { supabase } from '@/integrations/supabase/client';
import { ReactionType } from './types';
import { useToast } from '@/hooks/use-toast';
import { useOfflineAction } from '@/hooks/useOfflineAction';
import { isOnline } from '@/utils/offlineActions';
import { logger } from '@/utils/logger';

export const useHandleReaction = (
  postId: string, 
  userId: string | undefined,
  selectedReaction: ReactionType | null,
  setSelectedReaction: (reaction: ReactionType | null) => void,
  reactionCounts: {[key: string]: number},
  setReactionCounts: (counts: {[key: string]: number} | ((prev: {[key: string]: number}) => {[key: string]: number})) => void
) => {
  const { toast } = useToast();
  const { executeWithOfflineSupport } = useOfflineAction();
  
  const handleReaction = async (reaction: ReactionType) => {
    if (!userId) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para reagir a esta publicação.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }
    
    const isRemoving = selectedReaction?.label === reaction.label;
    
    // Store previous state for rollback
    const prevSelectedReaction = selectedReaction;
    const prevReactionCounts = { ...reactionCounts };
    
    // Optimistic update function
    const applyOptimisticUpdate = () => {
      if (isRemoving) {
        setSelectedReaction(null);
        setReactionCounts(prev => ({
          ...prev,
          [reaction.label]: Math.max(0, (prev[reaction.label] || 0) - 1)
        }));
      } else if (selectedReaction) {
        // Switching reaction
        setSelectedReaction(reaction);
        setReactionCounts(prev => ({
          ...prev,
          [selectedReaction.label]: Math.max(0, (prev[selectedReaction.label] || 0) - 1),
          [reaction.label]: (prev[reaction.label] || 0) + 1
        }));
      } else {
        // New reaction
        setSelectedReaction(reaction);
        setReactionCounts(prev => ({
          ...prev,
          [reaction.label]: (prev[reaction.label] || 0) + 1
        }));
      }
    };
    
    // Rollback function
    const rollback = () => {
      setSelectedReaction(prevSelectedReaction);
      setReactionCounts(prevReactionCounts);
    };
    
    // Online action
    const performOnlineAction = async (): Promise<boolean> => {
      if (isRemoving) {
        const { error } = await supabase
          .from('post_reactions')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', userId);
        
        if (error) throw error;
        
        setSelectedReaction(null);
        setReactionCounts(prev => ({
          ...prev,
          [reaction.label]: Math.max(0, (prev[reaction.label] || 0) - 1)
        }));
        
        toast({ title: "Reação removida", duration: 1500 });
        return true;
      } else {
        const { data: existingReaction } = await supabase
          .from('post_reactions')
          .select('reaction_type')
          .eq('post_id', postId)
          .eq('user_id', userId)
          .maybeSingle();
        
        if (existingReaction) {
          const oldReactionType = existingReaction.reaction_type;
          
          const { error } = await supabase
            .from('post_reactions')
            .update({ reaction_type: reaction.label })
            .eq('post_id', postId)
            .eq('user_id', userId);
          
          if (error) throw error;
          
          setSelectedReaction(reaction);
          setReactionCounts(prev => ({
            ...prev,
            [oldReactionType]: Math.max(0, (prev[oldReactionType] || 0) - 1),
            [reaction.label]: (prev[reaction.label] || 0) + 1
          }));
        } else {
          const { error } = await supabase
            .from('post_reactions')
            .insert({
              post_id: postId,
              user_id: userId,
              reaction_type: reaction.label
            });
          
          if (error) throw error;
          
          setSelectedReaction(reaction);
          setReactionCounts(prev => ({
            ...prev,
            [reaction.label]: (prev[reaction.label] || 0) + 1
          }));
        }
        
        toast({ title: `Você reagiu com ${reaction.emoji}`, duration: 1500 });
        return true;
      }
    };
    
    // If online, execute normally
    if (isOnline()) {
      try {
        await performOnlineAction();
      } catch (error) {
        logger.error('Error handling reaction:', error);
        toast({
          title: "Falha ao reagir",
          description: "Ocorreu um erro ao processar sua reação.",
          variant: "destructive",
          duration: 3000,
        });
      }
    } else {
      // If offline, save to IndexedDB with optimistic update
      await executeWithOfflineSupport(
        performOnlineAction,
        {
          type: 'reaction',
          action: isRemoving ? 'delete' : (selectedReaction ? 'update' : 'insert'),
          table: 'post_reactions',
          data: isRemoving 
            ? { post_id: postId, user_id: userId }
            : { post_id: postId, user_id: userId, reaction_type: reaction.label },
          userId,
          onOptimisticUpdate: applyOptimisticUpdate,
          onRevert: rollback
        }
      );
    }
  };
  
  return { handleReaction };
};
