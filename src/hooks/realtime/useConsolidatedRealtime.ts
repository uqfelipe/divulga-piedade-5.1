import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';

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

    // App settings changes - dispatch custom event for MaintenanceContext
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'app_settings' },
      (payload) => {
        logger.log('App settings change:', payload.eventType);
        if (payload.new) {
          window.dispatchEvent(new CustomEvent('app-settings-updated', { detail: payload.new }));
        }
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

