import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Post } from '@/types/post';
import { useProfilesEnrichment } from '@/hooks/common/useProfilesEnrichment';
import { useToastNotification } from '@/hooks/common/useToastNotification';
import { useRealtimePosts } from '@/hooks/realtime';

export const usePostsData = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { fetchProfiles, enrichWithProfiles } = useProfilesEnrichment();
  const { showError } = useToastNotification();
  
  // Adicionar realtime para posts
  useRealtimePosts();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        
        const { data, error: fetchError } = await supabase
          .from('posts')
          .select('*')
          .eq('is_hidden', false)
          .order('date', { ascending: false });
        
        if (fetchError) {
          throw fetchError;
        }
        
        if (data && data.length > 0) {
          const authorIds = data
            .filter(post => post.author)
            .map(post => post.author);
            
          const profilesMap = await fetchProfiles(authorIds);
          
          const processedData = data.map(post => ({
            ...post,
            is_anonymous: post.author_name.toLowerCase() === 'anônimo' || !post.author_name,
            author_username: post.author ? profilesMap.get(post.author)?.username ?? null : null,
            author_avatar: post.author ? profilesMap.get(post.author)?.avatar_url ?? post.author_avatar ?? null : post.author_avatar,
            author_is_verified: post.author ? Boolean(profilesMap.get(post.author)?.is_verified ?? false) : false
          }));
          
          setPosts(processedData);
        } else {
          setPosts([]);
        }
      } catch (err) {
        setError('Não foi possível carregar as postagens. Por favor, tente novamente mais tarde.');
        showError('Erro', 'Falha ao carregar as postagens');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const addPost = (newPost: Post) => {
    setPosts(prevPosts => [newPost, ...prevPosts]);
  };

  return {
    posts,
    setPosts,
    loading,
    error,
    addPost
  };
};
