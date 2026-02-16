import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

/**
 * Hook centralizado para buscar o avatar correto do usuário
 * Prioridade: profiles.avatar_url > fallback com iniciais
 * Atualização em tempo real quando o perfil muda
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
        // Usar maybeSingle para evitar erro quando perfil não existe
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

        // Perfil pode não existir ainda (race condition no signup)
        if (!profile) {
          logger.warn('Perfil não encontrado para userId:', userId);
          setLoading(false);
          return;
        }

        if (profile.avatar_url) {
          // Adicionar timestamp para evitar cache
          const avatarWithTimestamp = profile.avatar_url.includes('?') 
            ? `${profile.avatar_url}&t=${Date.now()}`
            : `${profile.avatar_url}?t=${Date.now()}`;
          setAvatarUrl(avatarWithTimestamp);
        } else if (profile.name) {
          // Fallback para avatar gerado por iniciais
          setAvatarUrl(`https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=random`);
        }
      } catch (error) {
        logger.error('Error fetching avatar:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAvatar();

    // Setup realtime listener para atualizar avatar quando perfil mudar
    if (!userId) return;

    const channel = supabase
      .channel(`profile-avatar-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${userId}`,
        },
        (payload) => {
          logger.log('Profile updated, refreshing avatar...', payload);
          const newProfile = payload.new as { avatar_url?: string; name?: string };
          
          if (newProfile?.avatar_url) {
            const avatarWithTimestamp = newProfile.avatar_url.includes('?') 
              ? `${newProfile.avatar_url}&t=${Date.now()}`
              : `${newProfile.avatar_url}?t=${Date.now()}`;
            setAvatarUrl(avatarWithTimestamp);
          } else if (newProfile?.name) {
            setAvatarUrl(`https://ui-avatars.com/api/?name=${encodeURIComponent(newProfile.name)}&background=random`);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return { avatarUrl, loading };
};
