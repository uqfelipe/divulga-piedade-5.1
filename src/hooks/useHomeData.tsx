import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useToast } from '@/hooks/use-toast';
import { isBusinessOpen } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';
import { persistQueryData, getPersistedQueryData } from '@/utils/queryPersistence';

export interface HomeBusinessItem {
  id: number;
  name: string;
  category: string;
  categoryLabel: string;
  rating: number;
  image: string;
  avatar_url?: string;
  cover_image?: string;
  is_open: boolean;
  slug?: string;
}

const fetchBusinessesData = async (): Promise<(HomeBusinessItem & { _rawCity?: unknown })[]> => {
  const { data: businessData, error: businessError } = await supabase
    .from('business_profiles_public')
    .select('*, city')
    .or('oculto.is.null,oculto.eq.false')
    .limit(20);
  
  if (businessError) throw businessError;
  
  if (!businessData || businessData.length === 0) return [];
  
  const businessesWithRatings = businessData.map((business) => {
    const isOpenByHours = business.opening_hours ? isBusinessOpen(business.opening_hours) : true;
    const computedIsOpen = (business.is_open ?? true) && isOpenByHours;
    return {
      id: business.business_id as number,
      name: business.name as string,
      category: business.category as string,
      categoryLabel: business.category as string,
      rating: (business.ratings as any)?.average || 0,
      image: business.cover_image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
      avatar_url: business.avatar_url || undefined,
      cover_image: business.cover_image || undefined,
      is_open: computedIsOpen,
      slug: business.slug || undefined,
      _rawCity: business.city
    };
  });
  
  return businessesWithRatings;
};

export const useHomeData = () => {
  const { user } = useAuth();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { toast } = useToast();
  const cityCtx = useUserCityContext();

  const cacheKey = `home-businesses-${JSON.stringify(cityCtx.userCities)}`;

  const { data: businesses = [], isLoading: isLoadingBusinesses } = useQuery({
    queryKey: ['home-businesses', cityCtx.userCities, cityCtx.isAdminOrMod],
    queryFn: async () => {
      const all = await fetchBusinessesData();
      const filtered = all.filter(b => shouldShowByCity((b as any)._rawCity, cityCtx.userCities, cityCtx.userId, cityCtx.isAdminOrMod));
      // Separate favorites first, shuffle non-favorites, take 4
      const favs = filtered.filter(b => isFavorite(String(b.id)));
      const nonFavs = filtered.filter(b => !isFavorite(String(b.id)));
      const shuffled = [...nonFavs].sort(() => 0.5 - Math.random());
      const result = [...favs, ...shuffled].slice(0, 4);
      persistQueryData(cacheKey, result);
      return result;
    },
    placeholderData: () => getPersistedQueryData<HomeBusinessItem[]>(cacheKey),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  // Handle favorite toggle for businesses
  const handleFavoriteToggle = useCallback(async (businessId: number) => {
    if (!user) {
      toast({ 
        title: 'Login necessário', 
        description: 'Você precisa estar logado para adicionar favoritos.', 
        variant: 'destructive' 
      });
      return;
    }
    
    // Fetch business data directly from the database to ensure we have the correct data
    const { data: businessProfile, error } = await supabase
      .from('business_profiles_public')
      .select('business_id, name, category, avatar_url, cover_image')
      .eq('business_id', businessId)
      .single();
    
    if (error || !businessProfile) {
      toast({ 
        title: 'Erro', 
        description: 'Não foi possível encontrar o comércio.', 
        variant: 'destructive' 
      });
      return;
    }
    
    const favoriteItem = {
      id: businessId.toString(),
      title: businessProfile.name,
      description: businessProfile.category || '',
      image: businessProfile.cover_image || '',
      avatarUrl: businessProfile.avatar_url || undefined,
      coverImage: businessProfile.cover_image || undefined,
      type: 'business' as const
    };
    
    if (isFavorite(businessId.toString())) {
      await removeFavorite(businessId.toString());
      toast({ 
        title: 'Removido dos favoritos', 
        description: 'Comércio removido dos seus favoritos com sucesso.', 
        duration: 3000 
      });
    } else {
      await addFavorite(favoriteItem);
      toast({ 
        title: 'Adicionado aos favoritos', 
        description: 'Comércio adicionado aos seus favoritos com sucesso.', 
        duration: 3000 
      });
    }
  }, [user, toast, addFavorite, removeFavorite, isFavorite]);

  return {
    businesses,
    isLoadingBusinesses,
    handleFavoriteToggle,
    isFavorite
  };
};
