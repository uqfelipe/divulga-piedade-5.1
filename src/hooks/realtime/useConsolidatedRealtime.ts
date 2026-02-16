import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Post } from '@/types/post';
import { logger } from '@/utils/logger';
import { createBatchedInvalidator, clearPendingInvalidations, DEBOUNCE_DELAYS } from '@/utils/debounceInvalidate';

/**
 * Hook consolidado para todas as subscriptions realtime
 * Usa um único canal WebSocket em vez de múltiplos canais separados
 * Isso reduz significativamente o consumo de CPU e bateria
 */
export function useConsolidatedRealtime() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  
  // Criar invalidator com batching usando useCallback para estabilidade
  const batchedInvalidate = useCallback(
    createBatchedInvalidator(queryClient),
    [queryClient]
  );

  useEffect(() => {
    // Evitar múltiplas subscriptions
    if (channelRef.current) return;

    const channel = supabase.channel('consolidated-realtime');

    // Posts changes - usa setQueryData diretamente (sem debounce para updates inline)
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'posts' },
      (payload) => {
        logger.log('Post change:', payload.eventType);
        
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
    );

    // Sell items changes - debounce 300ms
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'sell_items' },
      (payload) => {
        logger.log('Sell item change:', payload.eventType);
        batchedInvalidate(['sell-items'], DEBOUNCE_DELAYS.sellItems);
      }
    );

    // Business profiles changes - debounce 300ms
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'business_profiles' },
      (payload) => {
        logger.log('Business change:', payload.eventType);
        batchedInvalidate(['businesses'], DEBOUNCE_DELAYS.businesses);
        
        if (payload.eventType === 'UPDATE' && payload.new) {
          const businessId = (payload.new as { business_id?: number }).business_id;
          if (businessId) {
            batchedInvalidate(['business', businessId], DEBOUNCE_DELAYS.businesses);
          }
        }
      }
    );

    // News changes - debounce 500ms
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'news' },
      (payload) => {
        logger.log('News change:', payload.eventType);
        batchedInvalidate(['news'], DEBOUNCE_DELAYS.news);
      }
    );

    // Profiles changes - debounce 500ms
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'profiles' },
      (payload) => {
        logger.log('Profile change:', payload.eventType);
        batchedInvalidate(['profiles'], DEBOUNCE_DELAYS.profiles);
        
        if (payload.eventType === 'UPDATE' && payload.new) {
          const profileId = (payload.new as { id?: string }).id;
          if (profileId) {
            batchedInvalidate(['profile', profileId], DEBOUNCE_DELAYS.profiles);
            batchedInvalidate(['user-profile', profileId], DEBOUNCE_DELAYS.profiles);
          }
        }
      }
    );

    // Game scores changes - debounce 200ms (alta frequência)
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'game_scores' },
      (payload) => {
        logger.log('Game score change:', payload.eventType);
        batchedInvalidate(['game-ranking'], DEBOUNCE_DELAYS.gameScores);
        batchedInvalidate(['game-players-count'], DEBOUNCE_DELAYS.gameScores);
      }
    );

    // Pharmacy shifts changes - debounce 1000ms (muito raro)
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'pharmacy_shifts' },
      (payload) => {
        logger.log('Pharmacy shift change:', payload.eventType);
        batchedInvalidate(['pharmacy-shift-current'], DEBOUNCE_DELAYS.pharmacyShifts);
        batchedInvalidate(['pharmacy-shift-next'], DEBOUNCE_DELAYS.pharmacyShifts);
      }
    );

    // Bus schedules changes - debounce 1000ms (muito raro)
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'bus_schedules' },
      (payload) => {
        logger.log('Bus schedule change:', payload.eventType);
        batchedInvalidate(['bus-schedules'], DEBOUNCE_DELAYS.busSchedules);
      }
    );

    // Drivers changes - debounce 500ms
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'drivers' },
      (payload) => {
        logger.log('Driver change:', payload.eventType);
        batchedInvalidate(['drivers'], DEBOUNCE_DELAYS.drivers);
      }
    );

    // User favorites changes (filtrado por usuário) - debounce 300ms
    if (user) {
      channel.on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'user_favorites',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          logger.log('Favorite change:', payload.eventType);
          batchedInvalidate(['favorites', user.id], DEBOUNCE_DELAYS.favorites);
        }
      );
    }

    channelRef.current = channel;
    channel.subscribe();

    return () => {
      // Limpar timeouts pendentes e batch
      clearPendingInvalidations();
      
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [user?.id, queryClient, batchedInvalidate]);
}

/**
 * Hook para comments de um post específico
 * Mantido separado pois é ativado apenas quando visualizando um post
 */
export function useRealtimePostComments(postId: string | null) {
  const queryClient = useQueryClient();
  
  const batchedInvalidate = useCallback(
    createBatchedInvalidator(queryClient),
    [queryClient]
  );

  useEffect(() => {
    if (!postId) return;

    const channel = supabase
      .channel(`comments-${postId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_comments',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          logger.log('Comment change:', payload.eventType);
          batchedInvalidate(['comments', postId], DEBOUNCE_DELAYS.comments);
        }
      )
      .subscribe();

    return () => {
      clearPendingInvalidations();
      supabase.removeChannel(channel);
    };
  }, [postId, queryClient, batchedInvalidate]);
}
