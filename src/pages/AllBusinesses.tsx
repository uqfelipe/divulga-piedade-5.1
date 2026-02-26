import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { motion } from 'framer-motion';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useToast } from '@/hooks/use-toast';
import SearchBar from '@/components/SearchBar';
import BusinessCard from '@/components/businesses/BusinessCard';
import BusinessesSkeleton from '@/components/businesses/BusinessesSkeleton';
import { supabase } from '@/integrations/supabase/client';
import { HomeBusinessItem } from '@/hooks/useHomeData';
import { isBusinessOpen } from '@/lib/utils';
import { useSEO } from '@/hooks/useSEO';
import { logger } from '@/utils/logger';
import type { BusinessRatings } from '@/types/business';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

// Função para aleatorizar array (Fisher-Yates shuffle)
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Main component for all businesses page
const AllBusinesses: React.FC = () => {
  const [businesses, setBusinesses] = useState<HomeBusinessItem[]>([]);
  const [filteredBusinesses, setFilteredBusinesses] = useState<HomeBusinessItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const cityCtx = useUserCityContext();
  
  // SEO dinâmico
  useSEO({
    title: 'Todos os Comércios',
    description: 'Encontre todos os comércios e estabelecimentos de Piedade de Caratinga-MG. Restaurantes, lojas, serviços e muito mais.',
    keywords: 'comércios piedade de caratinga, estabelecimentos, restaurantes, lojas, serviços locais, caratinga, minas gerais',
    url: '/all-businesses',
  });

  useEffect(() => {
    const fetchBusinesses = async () => {
      try {
        setIsLoading(true);
        
        // Fetch all business profiles using public view (hides sensitive data)
        const { data: businessData, error: businessError } = await supabase
          .from('business_profiles_public')
          .select('business_id, name, category, cover_image, avatar_url, is_open, opening_hours, ratings, slug, city')
          .or('oculto.is.null,oculto.eq.false');

        if (businessError) throw businessError;

        if (businessData && businessData.length > 0) {
          // For each business, get its average rating from JSONB field
          const businessesWithRatings = businessData.map((business) => {
            // Compute open status
            const isOpenByHours = business.opening_hours ? isBusinessOpen(business.opening_hours) : true;
            const computedIsOpen = (business.is_open ?? true) && isOpenByHours;
            
            // Transform to match the Business interface
            return {
              id: business.business_id,
              name: business.name,
              category: business.category,
              categoryLabel: business.category,
            rating: (business.ratings as unknown as BusinessRatings | null)?.average ?? 0,
            image: business.cover_image ||
              "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
            avatar_url: business.avatar_url,
            cover_image: business.cover_image,
            is_open: computedIsOpen,
            slug: business.slug
          } as HomeBusinessItem;
            });
          
          // Filter by user city
          const cityFiltered = businessesWithRatings.filter((b, idx) =>
            shouldShowByCity(businessData[idx]?.city, cityCtx.userCities, cityCtx.userId, cityCtx.isAdminOrMod)
          );

          // Separar favoritos e não-favoritos, depois aleatorizar não-favoritos
          const favorites = cityFiltered.filter(b => isFavorite(String(b.id)));
          const nonFavorites = cityFiltered.filter(b => !isFavorite(String(b.id)));
          const shuffledNonFavorites = shuffleArray(nonFavorites);
          const orderedBusinesses = [...favorites, ...shuffledNonFavorites];
          
          setBusinesses(orderedBusinesses);
          setFilteredBusinesses(orderedBusinesses);
        } else {
          // If no data exists, use empty arrays
          setBusinesses([]);
          setFilteredBusinesses([]);
        }
      } catch (error) {
        logger.error('Error fetching businesses:', error);
        setBusinesses([]);
        setFilteredBusinesses([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBusinesses();
  }, [cityCtx.userCities, cityCtx.isAdminOrMod]);

  const handleSearch = (searchTerm: string) => {
    if (searchTerm.trim() === '') {
      setFilteredBusinesses(businesses);
      return;
    }
    
    const filtered = businesses.filter(business => 
      business.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      business.categoryLabel.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // Ordenar resultados filtrados: favoritos primeiro, depois aleatórios
    const favoritesFiltered = filtered.filter(b => isFavorite(String(b.id)));
    const nonFavoritesFiltered = filtered.filter(b => !isFavorite(String(b.id)));
    const shuffledNonFavoritesFiltered = shuffleArray(nonFavoritesFiltered);
    const orderedFiltered = [...favoritesFiltered, ...shuffledNonFavoritesFiltered];
    
    setFilteredBusinesses(orderedFiltered);
  };

  const handleFavoriteToggle = async (businessId: number) => {
    const business = businesses.find(b => b.id === businessId);
    if (!business) return;

    if (isFavorite(String(businessId))) {
      removeFavorite(String(businessId));
      toast({
        title: "Removido dos favoritos",
        description: `${business.name} foi removido dos seus favoritos.`,
        duration: 3000,
      });
    } else {
      // Fetch business details from Supabase to get avatar and cover (using public view)
      const { data: businessProfile } = await supabase
        .from('business_profiles_public')
        .select('avatar_url, cover_image')
        .eq('business_id', businessId)
        .single();

      addFavorite({
        id: String(businessId),
        title: business.name,
        description: business.categoryLabel,
        image: business.image,
        avatarUrl: businessProfile?.avatar_url || undefined,
        coverImage: businessProfile?.cover_image || undefined,
        type: 'business'
      });
      toast({
        title: "Adicionado aos favoritos",
        description: `${business.name} foi adicionado aos seus favoritos.`,
        duration: 3000,
      });
    }
    
    // Reordenar lista após mudança de favorito
    const updatedFavorites = businesses.filter(b => 
      b.id === businessId ? !isFavorite(String(businessId)) : isFavorite(String(b.id))
    );
    const updatedNonFavorites = businesses.filter(b => 
      b.id === businessId ? isFavorite(String(businessId)) : !isFavorite(String(b.id))
    );
    const shuffled = shuffleArray(updatedNonFavorites);
    const reordered = [...updatedFavorites, ...shuffled];
    
    setBusinesses(reordered);
    setFilteredBusinesses(reordered);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header title="Todos os Comércios" showBackButton showProfileButton={false} />
      
      <main className="flex-1 p-4 pb-20">
        <SearchBar 
          placeholder="Buscar estabelecimentos..." 
          onSearch={handleSearch}
          className="mb-4"
        />
        
        {isLoading ? (
          <BusinessesSkeleton />
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 gap-4"
          >
            {filteredBusinesses.length > 0 ? (
              filteredBusinesses.map((business, index) => (
                <BusinessCard 
                  key={business.id}
                  business={business}
                  index={index}
                  isFavorite={isFavorite(String(business.id))}
                  onFavoriteToggle={handleFavoriteToggle}
                  showAccessButton={false}
                />
              ))
            ) : (
              <div className="text-center py-6 text-muted-foreground col-span-2">
                Nenhum estabelecimento encontrado
              </div>
            )}
          </motion.div>
        )}
      </main>
      
      <BottomNavigation />
    </div>
  );
};

export default AllBusinesses;
