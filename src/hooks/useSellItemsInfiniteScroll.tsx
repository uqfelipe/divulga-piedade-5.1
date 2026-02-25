import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SellItem } from '@/hooks/useSellItems';
import { useAuth } from '@/contexts/AuthContext';
import { parseCityFromDb } from '@/utils/cityHelpers';
import { shouldShowSellItem } from '@/utils/sellItemCityFilter';

const ITEMS_PER_PAGE = 5;

interface UserCityContext {
  userCities: string[];
  userId: string | null;
  isAdminOrMod: boolean;
}

const fetchSellItemsPage = async (
  { pageParam = 0 },
  cityCtx: UserCityContext
): Promise<{ items: SellItem[]; nextPage: number | undefined }> => {
  const from = pageParam * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  const { data, error } = await supabase
    .from('sell_items')
    .select('*')
    .eq('is_active', true)
    .eq('is_sold', false)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    throw error;
  }

  if (!data || data.length === 0) {
    return { items: [], nextPage: undefined };
  }

  const sellerIds = [...new Set(data.map(item => item.user_id).filter(Boolean))];
  let profilesMap = new Map();
  
  if (sellerIds.length > 0) {
    const { data: profilesData } = await supabase
      .from('profiles_public')
      .select('id, username, name, avatar_url, is_verified')
      .in('id', sellerIds);
      
    if (profilesData) {
      profilesData.forEach(profile => {
        profilesMap.set(profile.id, profile);
      });
    }
  }
  
  const processedData = data.map(item => {
    const profile = item.user_id ? profilesMap.get(item.user_id) : null;
    return {
      ...item,
      id: item.id,
      image: item.images && item.images.length > 0 ? item.images[0] : null,
      seller: item.seller_name,
      seller_avatar: profile?.avatar_url || item.seller_avatar,
      seller_username: profile?.username || null,
      seller_is_verified: profile?.is_verified || false,
      whatsapp: item.whatsapp || null,
      date: new Date(item.date).toLocaleDateString('pt-BR'),
      item_type: (item.item_type as 'sell' | 'trade' | 'donate') || 'sell'
    };
  }) as SellItem[];

  // Filtrar por cidade do usuário - usar dados brutos antes do cast
  const filteredData = processedData.filter((item, idx) => {
    const rawUserId = data[idx]?.user_id || data[idx]?.seller_id;
    return shouldShowSellItem(data[idx]?.city, rawUserId, cityCtx.userCities, cityCtx.userId, cityCtx.isAdminOrMod);
  });

  const hasMore = processedData.length === ITEMS_PER_PAGE;
  
  return {
    items: filteredData,
    nextPage: hasMore ? pageParam + 1 : undefined
  };
};

export const useSellItemsInfiniteScroll = () => {
  const { user } = useAuth();

  // Buscar cidades e role do usuário uma vez
  const { data: cityCtx } = useQuery<UserCityContext>({
    queryKey: ['user-city-context', user?.id],
    queryFn: async () => {
      if (!user) return { userCities: [], userId: null, isAdminOrMod: false };

      const [sensitiveRes, roleRes] = await Promise.all([
        supabase.rpc('get_my_sensitive_profile_data'),
        supabase.from('user_roles').select('role').eq('user_id', user.id),
      ]);

      const userCities = sensitiveRes.data
        ? parseCityFromDb((sensitiveRes.data as Record<string, unknown>).city)
        : [];
      const isAdminOrMod = roleRes.data?.some(r => r.role === 'admin' || r.role === 'moderator') || false;

      return { userCities, userId: user.id, isAdminOrMod };
    },
    staleTime: 5 * 60 * 1000,
  });

  const resolvedCtx: UserCityContext = cityCtx || { userCities: [], userId: user?.id || null, isAdminOrMod: false };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error
  } = useInfiniteQuery({
    queryKey: ['sell-items-infinite', resolvedCtx.userCities, resolvedCtx.isAdminOrMod],
    queryFn: (ctx) => fetchSellItemsPage(ctx, resolvedCtx),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const items = data?.pages.flatMap(page => page.items) ?? [];

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return {
    items,
    isLoading,
    isLoadingMore: isFetchingNextPage,
    hasMore: !!hasNextPage,
    loadMore,
    error
  };
};
