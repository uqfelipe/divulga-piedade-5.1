import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToastNotification } from './common/useToastNotification';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/utils/logger';

export const useGameScore = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToastNotification();
  const { user } = useAuth();

  const saveScore = useMutation({
    mutationFn: async (score: number) => {
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      // Buscar pontuação atual
      const { data: currentScore } = await supabase
        .from('game_scores')
        .select('coins')
        .eq('user_id', user.id)
        .maybeSingle();

      const isNewRecord = !currentScore || score > currentScore.coins;

      // Se a nova pontuação for maior, atualizar
      if (isNewRecord) {
        const { error } = await supabase
          .from('game_scores')
          .upsert({
            user_id: user.id,
            coins: score,
            level: score >= 50 ? 'Expert' : score >= 20 ? 'Avançado' : 'Novato',
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_id'
          });

        if (error) {
          logger.error('Erro ao salvar pontuação:', error);
          throw error;
        }
      }

      return { isNewRecord };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['game-ranking'] });
      
      if (data.isNewRecord) {
        showSuccess('Novo recorde!', 'Sua pontuação foi salva no ranking');
      }
    },
    onError: (error) => {
      logger.error('Erro ao salvar pontuação:', error);
      showError('Erro', 'Não foi possível salvar a pontuação');
    }
  });

  return { saveScore };
};
