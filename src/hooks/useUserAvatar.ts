import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

/**
 * Hook centralizado para buscar o avatar correto do usuário
 * Prioridade: profiles.avatar_url > fallback com iniciais
 */
export const useUserAvatar = (userId?: string) => {
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAvatar = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('avatar_url, name')
          .eq('id', userId)
          .maybeSingle();

        if (error) {
          logger.error('Error fetching profile:', error);
          setLoading(false);
          return;
        }

        if (!profile) {
          logger.warn('Perfil não encontrado para userId:', userId);
          setLoading(false);
          return;
        }

        if (profile.avatar_url) {
          setAvatarUrl(profile.avatar_url);
        } else if (profile.name) {
          setAvatarUrl(`https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random`);
        }
      } catch (error) {
        logger.error('Error fetching avatar:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAvatar();
  }, [userId]);

  return { avatarUrl, loading };
};
