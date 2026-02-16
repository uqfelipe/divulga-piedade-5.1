import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { logger } from '@/utils/logger';

/**
 * @deprecated Use useConsolidatedRealtime instead for better performance
 */
export function useRealtimeSellItems() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('sell-items-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sell_items',
        },
        (payload) => {
          logger.log('Sell item change:', payload);
          queryClient.invalidateQueries({ queryKey: ['sell-items'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
