
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/hooks/profile/useProfileData';
import { useToast } from '@/hooks/use-toast';
import { Post } from '@/hooks/usePosts';
import { SellItem } from '@/hooks/useSellItems';

interface UserProfileData {
  profile: Profile | null;
  posts: Post[];
  sellItems: SellItem[];
  loading: boolean;
  error: Error | null;
}

export const useUserProfile = (userId: string | number): UserProfileData => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [sellItems, setSellItems] = useState<SellItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        // Reset states for a new fetch
        setLoading(true);
        setError(null);
        
        // Check if userId is valid
        if (!userId) {
          setLoading(false);
          return;
        }
        
        // Convert userId to string format (UUIDs in Supabase are strings)
        // Use regex to check if it's a valid UUID format (if it's a numeric ID, we'll need special handling)
        const userIdStr = userId.toString();
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userIdStr);
        
        // If it's not a UUID and appears to be a numeric ID, we need to handle this differently
        if (!isUUID && !isNaN(Number(userIdStr))) {
          // For handling numeric IDs, we would typically do something different
          // But for now, we'll continue with the string representation with caution
          console.log('Warning: Using numeric ID as string for UUID comparison');
        }
        
        // Busca o perfil do usuário usando view pública (não expõe dados sensíveis)
        const { data: profileData, error: profileError } = await supabase
          .from('profiles_public')
          .select('*')
          .eq('id', userIdStr)
          .eq('is_hidden', false) // Filtrar usuários ocultos
          .maybeSingle(); // Use maybeSingle instead of single to avoid errors when no data is found
        
        if (profileError) {
          throw profileError;
        }
        
        setProfile(profileData as Profile | null);
        
        // Busca as publicações do usuário (only if we found a profile)
        if (profileData) {
          const { data: postsData, error: postsError } = await supabase
            .from('posts')
            .select('*')
            .eq('author', userIdStr)
            .eq('is_hidden', false)
            .order('date', { ascending: false });
          
          if (postsError) {
            console.error('Erro ao buscar posts:', postsError);
          } else {
            setPosts(postsData || []);
          }
          
          // Busca os itens à venda do usuário
          const { data: sellItemsData, error: sellItemsError } = await supabase
            .from('sell_items')
            .select('*')
            .eq('seller_id', userIdStr)
            .eq('is_active', true)
            .order('created_at', { ascending: false });
          
          if (sellItemsError) {
            console.error('Erro ao buscar itens à venda:', sellItemsError);
          } else if (sellItemsData) {
            // Process items with proper type safety
            const processedItems = sellItemsData.map(item => ({
              ...item,
              item_type: (item.item_type === 'sell' || item.item_type === 'trade' || item.item_type === 'donate') 
                ? item.item_type 
                : 'sell'
            }));
            
            setSellItems(processedItems as SellItem[]);
          }
        } else {
          // If no profile was found, set empty arrays for posts and sell items
          setPosts([]);
          setSellItems([]);
        }
      } catch (err) {
        console.error('Erro ao buscar perfil do usuário:', err);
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

    // Start fetching immediately
    fetchUserProfile();

    // Subscribe to profile changes in real-time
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
            console.log('Profile updated in real-time:', payload);
            setProfile(payload.new as Profile);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [userId, toast]);

  return { profile, posts, sellItems, loading, error };
};
