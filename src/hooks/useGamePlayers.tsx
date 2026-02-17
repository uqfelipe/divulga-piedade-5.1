import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

export const useGamePlayers = () => {
  return useQuery({
    queryKey: ['game-players-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('game_scores')
        .select('user_id', { count: 'exact', head: true });

      if (error) {
        logger.error('Error fetching players count:', error);
        return 0;
      }

      return count || 0;
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
};
