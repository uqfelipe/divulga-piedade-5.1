import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { Post } from '@/types/post';
import { logger } from '@/utils/logger';

export function useRealtimePosts() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('posts-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'posts',
        },
        (payload) => {
          logger.log('Post change:', payload);
          
          // Apply delta instead of invalidating everything
          if (payload.eventType === 'INSERT') {
            queryClient.setQueryData(['posts'], (oldData: Post[] | undefined) => {
              if (!oldData) return oldData;
              return [payload.new as Post, ...oldData];
            });
          } else if (payload.eventType === 'UPDATE') {
            queryClient.setQueryData(['posts'], (oldData: Post[] | undefined) => {
              if (!oldData) return oldData;
              return oldData.map(post => 
                post.id === (payload.new as Post).id ? { ...post, ...(payload.new as Post) } : post
              );
            });
          } else if (payload.eventType === 'DELETE') {
            queryClient.setQueryData(['posts'], (oldData: Post[] | undefined) => {
              if (!oldData) return oldData;
              return oldData.filter(post => post.id !== (payload.old as Post).id);
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
