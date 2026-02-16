import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { logger } from '@/utils/logger';

export function useRealtimeBusinesses() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('businesses-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'business_profiles',
        },
        (payload) => {
          logger.log('Business change:', payload);
          
          // Invalidate related queries
          queryClient.invalidateQueries({ queryKey: ['businesses'] });
          
          // If it's a specific business update, also invalidate that
          if (payload.eventType === 'UPDATE' && payload.new) {
            const businessId = (payload.new as any).business_id;
            queryClient.invalidateQueries({ queryKey: ['business', businessId] });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
