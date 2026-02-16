import { supabase } from '@/integrations/supabase/client';
import { Post } from '@/types/post';
import { useToastNotification } from '@/hooks/common/useToastNotification';

export const usePostsMutations = (posts: Post[], setPosts: (posts: Post[]) => void) => {
  const { showSuccess, showError } = useToastNotification();

  const deletePost = async (postId: string, authorId: string | null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        showError('Erro', 'Você precisa estar logado para excluir postagens');
        return false;
      }

      // Check if user has admin or moderator role via user_roles table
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
      
      setPosts(posts.filter(post => post.id !== postId));
      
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
  };

  const updatePost = async (postId: string, updatedData: Partial<Post>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        showError('Erro', 'Você precisa estar logado para editar postagens');
        return false;
      }

      const postToUpdate = posts.find(p => p.id === postId);
      
      // Check if user has admin or moderator role via user_roles table
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const isAdminOrMod = roleData?.some(r => 
        r.role === 'admin' || r.role === 'moderator'
      );
      
      if (postToUpdate?.author && user.id !== postToUpdate.author && !isAdminOrMod) {
        showError('Erro', 'Você não tem permissão para editar esta postagem');
        return false;
      }
      
      const { error } = await supabase
        .from('posts')
        .update(updatedData)
        .eq('id', postId);
      
      if (error) {
        throw error;
      }
      
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, ...updatedData }
          : post
      ));
      
      showSuccess('Sucesso', 'Postagem atualizada com sucesso');
      return true;
    } catch (err) {
      showError('Erro', 'Não foi possível atualizar a postagem');
      return false;
    }
  };

  const hidePost = async (postId: string, hide: boolean) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        showError('Erro', 'Você precisa estar logado');
        return false;
      }

      // Check if user has admin or moderator role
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
      
      // Update local state
      setPosts(posts.map(post => 
        post.id === postId ? { ...post, is_hidden: hide } : post
      ));
      
      showSuccess('Sucesso', hide ? 'Postagem ocultada' : 'Postagem visível novamente');
      return true;
    } catch (err) {
      showError('Erro', 'Não foi possível alterar a visibilidade da postagem');
      return false;
    }
  };

  return {
    deletePost,
    updatePost,
    hidePost
  };
};
