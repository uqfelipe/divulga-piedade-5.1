import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SellItem } from '@/hooks/useSellItems';
import { useCity, type AvailableCity } from '@/contexts/CityContext';

const ITEMS_PER_PAGE = 5;

const fetchSellItemsPage = async ({ pageParam = 0, city }: { pageParam?: number; city: AvailableCity | null }): Promise<{ items: SellItem[]; nextPage: number | undefined }> => {
  const from = pageParam * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  let query = supabase
    .from('sell_items')
    .select('*')
    .eq('is_active', true)
    .eq('is_sold', false);
  
  if (city) {
    query = query.eq('location', city);
  }
  
  const { data, error } = await query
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

  const hasMore = processedData.length === ITEMS_PER_PAGE;
  
  return {
    items: processedData,
    nextPage: hasMore ? pageParam + 1 : undefined
  };
};

export const useSellItemsInfiniteScroll = () => {
  const { selectedCity } = useCity();
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error
  } = useInfiniteQuery({
    queryKey: ['sell-items-infinite', selectedCity],
    queryFn: ({ pageParam }) => fetchSellItemsPage({ pageParam, city: selectedCity }),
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
