import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

interface RankingPlayer {
  user_id: string;
  coins: number;
  level: string;
  player_name: string;
  player_avatar: string | null;
  player_username: string | null;
  is_verified: boolean;
  updated_at: string;
}

export const useGameRanking = () => {
  return useQuery({
    queryKey: ['game-ranking'],
    queryFn: async () => {
      // Buscar todos os scores ordenados por coins
      const { data: scores, error } = await supabase
        .from('game_scores')
        .select('user_id, coins, level, updated_at')
        .order('coins', { ascending: false })
        .limit(50);

      if (error) throw error;

      const userIds = scores?.map(s => s.user_id) || [];
      
      if (userIds.length === 0) {
        return [];
      }

      // Buscar TODOS os perfis dos jogadores (sem filtrar por is_hidden na query)
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, name, avatar_url, username, is_verified, is_hidden')
        .in('id', userIds);

      if (profilesError) {
        logger.error('Error fetching profiles for ranking:', profilesError);
      }

      // Mapear scores com dados dos perfis (mostrar todos os jogadores que têm perfil)
      const ranking: RankingPlayer[] = (scores || [])
        .filter(score => {
          const profile = profiles?.find(p => p.id === score.user_id);
          // Incluir se o perfil existe (mesmo se is_hidden for true - o jogador quis jogar)
          return profile !== undefined;
        })
        .map(score => {
          const profile = profiles?.find(p => p.id === score.user_id);
          
          // Usar nome do perfil, ou username, ou fallback
          const playerName = profile?.name || profile?.username || 'Jogador';
          
          // Usar avatar do perfil, ou gerar um avatar baseado no nome
          const playerAvatar = profile?.avatar_url || 
            `https://ui-avatars.com/api/?name=${encodeURIComponent(playerName)}&background=random&size=128`;
          
          return {
            user_id: score.user_id,
            coins: score.coins,
            level: score.level,
            updated_at: score.updated_at,
            player_name: playerName,
            player_avatar: playerAvatar,
            player_username: profile?.username || null,
            is_verified: Boolean(profile?.is_verified)
          };
        });

      return ranking;
    },
  });
};
