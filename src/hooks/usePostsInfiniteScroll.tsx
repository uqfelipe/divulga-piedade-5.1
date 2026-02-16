import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Post } from '@/types/post';
import { useToastNotification } from '@/hooks/common/useToastNotification';
import { useCallback } from 'react';

const ITEMS_PER_PAGE = 5;

const fetchPostsPage = async ({ pageParam = 0 }): Promise<{ posts: Post[]; nextPage: number | undefined }> => {
  const from = pageParam * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('is_hidden', false)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw error;
  }

  const formatted = (data || []) as Post[];
  const hasMore = formatted.length === ITEMS_PER_PAGE;

  return {
    posts: formatted,
    nextPage: hasMore ? pageParam + 1 : undefined
  };
};

export const usePostsInfiniteScroll = () => {
  const { showSuccess, showError } = useToastNotification();
  const queryClient = useQueryClient();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error
  } = useInfiniteQuery({
    queryKey: ['posts-infinite'],
    queryFn: fetchPostsPage,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const posts = data?.pages.flatMap(page => page.posts) ?? [];

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const deletePost = useCallback(async (postId: string, authorId: string | null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        showError('Erro', 'Você precisa estar logado para excluir postagens');
        return false;
      }

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const isAdminOrMod = roleData?.some(r => 
        r.role === 'admin' || r.role === 'moderator'
      );
      
      if (authorId && user.id !== authorId && !isAdminOrMod) {
        showError('Erro', 'Você não tem permissão para excluir esta postagem');
        return false;
      }
      
      const { data: postData } = await supabase
        .from('posts')
        .select('image')
        .eq('id', postId)
        .single();
      
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId);
      
      if (error) {
        throw error;
      }
      
      // Invalidate query to refetch
      queryClient.invalidateQueries({ queryKey: ['posts-infinite'] });
      
      if (postData?.image && !postData.image.includes('source.unsplash.com')) {
        const { deleteStorageImages } = await import('@/utils/storageHelpers');
        await deleteStorageImages(postData.image);
      }
      
      showSuccess('Sucesso', 'Postagem excluída com sucesso');
      return true;
    } catch (err) {
      showError('Erro', 'Não foi possível excluir a postagem');
      return false;
    }
  }, [showSuccess, showError, queryClient]);

  const hidePost = useCallback(async (postId: string, hide: boolean) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        showError('Erro', 'Você precisa estar logado');
        return false;
      }

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const isAdminOrMod = roleData?.some(r => 
        r.role === 'admin' || r.role === 'moderator'
      );
      
      if (!isAdminOrMod) {
        showError('Erro', 'Apenas administradores podem ocultar postagens');
        return false;
      }
      
      const { error } = await supabase
        .from('posts')
        .update({ is_hidden: hide })
        .eq('id', postId);
      
      if (error) {
        throw error;
      }
      
      // Invalidate query to refetch
      queryClient.invalidateQueries({ queryKey: ['posts-infinite'] });
      
      showSuccess('Sucesso', hide ? 'Postagem ocultada' : 'Postagem visível novamente');
      return true;
    } catch (err) {
      showError('Erro', 'Não foi possível alterar a visibilidade da postagem');
      return false;
    }
  }, [showSuccess, showError, queryClient]);

  return {
    posts,
    isLoading,
    isLoadingMore: isFetchingNextPage,
    hasMore: !!hasNextPage,
    loadMore,
    deletePost,
    hidePost,
    error
  };
};
