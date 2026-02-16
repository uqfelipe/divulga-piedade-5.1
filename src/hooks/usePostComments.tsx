import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useOfflineAction } from '@/hooks/useOfflineAction';
import { isOnline } from '@/utils/offlineActions';
import { commentSchema, validateInput } from '@/utils/inputValidation';
export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user_name?: string;
  username?: string;
  user_avatar?: string;
  is_verified?: boolean;
}

export const usePostComments = (postId: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { executeWithOfflineSupport } = useOfflineAction();
  useEffect(() => {
    fetchComments();
    
    // Set up real-time subscription
    const channel = supabase
      .channel(`post_comments:${postId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'post_comments',
        filter: `post_id=eq.${postId}`
      }, async (payload) => {
        // Fetch user data for the new comment (use public view)
        const { data: profile } = await supabase
          .from('profiles_public')
          .select('name, username, avatar_url, is_verified')
          .eq('id', payload.new.user_id)
          .single();
        
        const newComment: Comment = {
          id: payload.new.id,
          post_id: payload.new.post_id,
          user_id: payload.new.user_id,
          content: payload.new.content,
          created_at: payload.new.created_at,
          user_name: profile?.name || 'Usuário',
          username: profile?.username || null,
          user_avatar: profile?.avatar_url || null,
          is_verified: profile?.is_verified || false
        };
        
        setComments(prev => [newComment, ...prev]);
      })
      .on('postgres_changes', {
        event: 'DELETE',
        schema: 'public',
        table: 'post_comments',
        filter: `post_id=eq.${postId}`
      }, (payload) => {
        setComments(prev => prev.filter(c => c.id !== payload.old.id));
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'post_comments',
        filter: `post_id=eq.${postId}`
      }, async (payload) => {
        // Fetch user data for the updated comment (use public view)
        const { data: profile } = await supabase
          .from('profiles_public')
          .select('name, username, avatar_url, is_verified')
          .eq('id', payload.new.user_id)
          .single();
        
        const updatedComment: Comment = {
          id: payload.new.id,
          post_id: payload.new.post_id,
          user_id: payload.new.user_id,
          content: payload.new.content,
          created_at: payload.new.created_at,
          user_name: profile?.name || 'Usuário',
          username: profile?.username || null,
          user_avatar: profile?.avatar_url || null,
          is_verified: profile?.is_verified || false
        };
        
        setComments(prev => prev.map(c => c.id === updatedComment.id ? updatedComment : c));
      })
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      
      // Fetch comments
      const { data: commentsData, error: commentsError } = await supabase
        .from('post_comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: false });
      
      if (commentsError) throw commentsError;
      
      if (commentsData && commentsData.length > 0) {
        // Get unique user IDs
        const userIds = [...new Set(commentsData.map(c => c.user_id))];
        
        // Fetch user profiles (use public view)
        const { data: profiles } = await supabase
          .from('profiles_public')
          .select('id, name, username, avatar_url, is_verified')
          .in('id', userIds);
        
        // Create a map of user data
        const userMap = new Map(
          profiles?.map(p => [p.id, { name: p.name, username: p.username, avatar_url: p.avatar_url, is_verified: p.is_verified }]) || []
        );
        
        // Combine comments with user data
        const enrichedComments = commentsData.map(comment => ({
          ...comment,
          user_name: userMap.get(comment.user_id)?.name || 'Usuário',
          username: userMap.get(comment.user_id)?.username || null,
          user_avatar: userMap.get(comment.user_id)?.avatar_url || null,
          is_verified: userMap.get(comment.user_id)?.is_verified || false
        }));
        
        setComments(enrichedComments);
      } else {
        setComments([]);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast({
        title: 'Erro',
        description: 'Não foi possível carregar os comentários',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (content: string, userId: string) => {
    // Validate comment content
    const validation = validateInput(commentSchema, { content });
    
    if (!validation.success) {
      toast({
        title: 'Erro de validação',
        description: validation.errors?.[0] || 'Comentário inválido',
        variant: 'destructive',
      });
      return false;
    }
    
    const validatedContent = validation.data!.content;
    
    const performOnlineAction = async (): Promise<boolean> => {
      const { error } = await supabase
        .from('post_comments')
        .insert({
          post_id: postId,
          user_id: userId,
          content: validatedContent
        });
      
      if (error) throw error;
      
      toast({
        title: 'Comentário adicionado',
        duration: 1500,
      });
      
      return true;
    };

    // If online, execute normally
    if (isOnline()) {
      try {
        return await performOnlineAction();
      } catch (error) {
        console.error('Error adding comment:', error);
        toast({
          title: 'Erro',
          description: 'Não foi possível adicionar o comentário',
          variant: 'destructive',
        });
        return false;
      }
    }

    // If offline, save to IndexedDB
    const result = await executeWithOfflineSupport(
      performOnlineAction,
      {
        type: 'comment',
        action: 'insert',
        table: 'post_comments',
        data: {
          post_id: postId,
          user_id: userId,
          content: validatedContent
        },
        userId
      }
    );

    return result.success;
  };

  const deleteComment = async (commentId: string, userId: string) => {
    // Optimistic update - remove immediately from local state
    setComments(prev => prev.filter(c => c.id !== commentId));
    
    try {
      const { error } = await supabase
        .from('post_comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', userId);
      
      if (error) throw error;
      
      toast({
        title: 'Comentário excluído',
        duration: 1500,
      });
      
      return true;
    } catch (error) {
      console.error('Error deleting comment:', error);
      // Revert optimistic update on error
      fetchComments();
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o comentário',
        variant: 'destructive',
      });
      return false;
    }
  };

  return {
    comments,
    loading,
    addComment,
    deleteComment,
    commentsCount: comments.length
  };
};
