
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/hooks/profile/useProfileData';
import { useToast } from '@/hooks/use-toast';
import { SellItem } from '@/hooks/useSellItems';
import { logger } from '@/utils/logger';

interface UserProfileData {
  profile: Profile | null;
  sellItems: SellItem[];
  loading: boolean;
  error: Error | null;
}

export const useUserProfile = (userId: string | number): UserProfileData => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sellItems, setSellItems] = useState<SellItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        
        if (!userId) {
          setLoading(false);
          return;
        }
        
        const userIdStr = userId.toString();
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userIdStr);
        
        if (!isUUID && !isNaN(Number(userIdStr))) {
          logger.warn('Warning: Using numeric ID as string for UUID comparison');
        }
        
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userIdStr)
          .eq('is_hidden', false)
          .maybeSingle();
        
        if (profileError) {
          throw profileError;
        }
        
        setProfile(profileData as Profile | null);
        
        if (profileData) {
          const { data: sellItemsData, error: sellItemsError } = await supabase
            .from('sell_items')
            .select('*')
            .eq('seller_id', userIdStr)
            .eq('is_active', true)
            .order('created_at', { ascending: false });
          
          if (sellItemsError) {
            logger.error('Erro ao buscar itens à venda:', sellItemsError);
          } else if (sellItemsData) {
            const processedItems = sellItemsData.map(item => ({
              ...item,
              item_type: (item.item_type === 'sell' || item.item_type === 'trade' || item.item_type === 'donate') 
                ? item.item_type 
                : 'sell',
              date: item.date
                ? new Date(item.date).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
                : item.created_at
                  ? new Date(item.created_at).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
                  : '',
            }));
            
            setSellItems(processedItems as SellItem[]);
          }
        } else {
          setSellItems([]);
        }
      } catch (err) {
        logger.error('Erro ao buscar perfil do usuário:', err);
        setError(err instanceof Error ? err : new Error('Erro ao buscar dados do perfil'));
        toast({
          title: "Erro",
          description: "Não foi possível carregar os dados do perfil",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();

    const userIdStr = userId?.toString();
    if (userIdStr) {
      const channel = supabase
        .channel(`profile-${userIdStr}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'profiles',
            filter: `id=eq.${userIdStr}`
          },
          (payload) => {
            logger.log('Profile updated in real-time:', payload);
            setProfile(payload.new as Profile);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [userId, toast]);

  return { profile, sellItems, loading, error };
};
