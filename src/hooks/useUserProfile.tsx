
import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SellItem } from '@/hooks/useSellItems';
import { logger } from '@/utils/logger';

// Tipo público — apenas campos disponíveis na view profiles_public (sem PII)
export interface PublicProfile {
  id: string;
  name: string | null;
  username: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  city: string | null;
  neighborhood: string | null;
  funcao_user: string | null;
  created_at: string | null;
  is_hidden: boolean | null;
  is_verified: boolean | null;
}

interface UserProfileData {
  profile: PublicProfile | null;
  sellItems: SellItem[];
  loading: boolean;
  error: Error | null;
}

export const useUserProfile = (userId: string | number): UserProfileData => {
  const queryClient = useQueryClient();
  const userIdStr = userId?.toString() ?? '';

  // Query #1 — perfil público do usuário (via view profiles_public — sem PII)
  const {
    data: profile = null,
    isLoading: profileLoading,
    error: profileError,
  } = useQuery({
    queryKey: ['user-profile-by-id', userIdStr],
    queryFn: async () => {
      if (!userIdStr) return null;

      const { data, error } = await supabase
        .from('profiles_public')
        .select('*')
        .eq('id', userIdStr)
        .eq('is_hidden', false)
        .maybeSingle();

      if (error) throw error;
      return (data as PublicProfile | null);
    },
    enabled: !!userIdStr,
  });

  // Query #2 — itens à venda do usuário (dependente da query #1)
  const {
    data: sellItems = [],
    isLoading: itemsLoading,
    error: itemsError,
  } = useQuery({
    queryKey: ['user-profile-sell-items', userIdStr],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sell_items')
        .select('*')
        .eq('seller_id', userIdStr)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Erro ao buscar itens à venda:', error);
        throw error;
      }

      return (data ?? []).map(item => ({
        ...item,
        item_type: (item.item_type === 'sell' || item.item_type === 'trade' || item.item_type === 'donate')
          ? item.item_type
          : 'sell',
        date: item.date
          ? new Date(item.date).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
          : item.created_at
            ? new Date(item.created_at).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
            : '',
      })) as SellItem[];
    },
    enabled: !!profile?.id,
  });

  // Realtime — invalida o cache ao receber UPDATE no perfil
  useEffect(() => {
    if (!userIdStr) return;

    const channel = supabase
      .channel(`user-profile-realtime-${userIdStr}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${userIdStr}`,
        },
        (payload) => {
          logger.log('Profile updated in real-time:', payload);
          queryClient.invalidateQueries({ queryKey: ['user-profile-by-id', userIdStr] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userIdStr, queryClient]);

  const error = (profileError ?? itemsError) instanceof Error
    ? (profileError ?? itemsError) as Error
    : profileError || itemsError
      ? new Error('Erro ao buscar dados do perfil')
      : null;

  return {
    profile,
    sellItems,
    loading: profileLoading || itemsLoading,
    error,
  };
};
