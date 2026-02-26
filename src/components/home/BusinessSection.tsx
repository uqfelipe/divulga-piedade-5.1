import React, { useEffect, useState } from 'react';
import SectionHeader from '../SectionHeader';
import BusinessCard from '../businesses/BusinessCard';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { isBusinessOpen } from '@/lib/utils';
import { useFavorites } from '@/contexts/FavoritesContext';
import { logger } from '@/utils/logger';
import { HomeBusinessItem } from '@/hooks/useHomeData';
import type { BusinessRatings } from '@/types/business';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

// Fisher-Yates shuffle function
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

interface BusinessSectionProps {
  businesses: HomeBusinessItem[];
  isFavorite: (id: string) => boolean;
  onFavoriteToggle: (id: number) => void;
}

const BusinessSection: React.FC<BusinessSectionProps> = ({ 
  businesses, 
  isFavorite, 
  onFavoriteToggle 
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { isFavorite: checkIsFavorite } = useFavorites();
  const cityCtx = useUserCityContext();
  const [realBusinesses, setRealBusinesses] = useState<HomeBusinessItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRealBusinesses = async () => {
      try {
        setLoading(true);
        
        const { data: businessData, error: businessError } = await supabase
          .from('business_profiles_public')
          .select('business_id, name, category, cover_image, avatar_url, is_open, opening_hours, ratings, slug, city')
          .or('oculto.is.null,oculto.eq.false')
          .limit(20);

        if (businessError) throw businessError;

        if (businessData && businessData.length > 0) {
          const businessesWithRatings = businessData.map((business) => {
            const isOpenByHours = business.opening_hours ? isBusinessOpen(business.opening_hours) : true;
            const computedIsOpen = (business.is_open ?? true) && isOpenByHours;
            
            return {
              id: business.business_id as number,
              name: business.name as string,
              category: business.category as string,
              categoryLabel: business.category as string,
              rating: (business.ratings as unknown as BusinessRatings | null)?.average ?? 0,
              image: business.cover_image || 
                "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
              is_open: computedIsOpen,
              avatar_url: business.avatar_url || undefined,
              slug: business.slug || undefined
            };
          });
          
          // Filter by user city
          const cityFiltered = businessesWithRatings.filter(b => {
            const raw = businessData.find(d => d.business_id === b.id);
            return shouldShowByCity(raw?.city, cityCtx.userCities, cityCtx.userId, cityCtx.isAdminOrMod);
          });

          // Separate favorites and non-favorites, then shuffle non-favorites
          const favorites = cityFiltered.filter(b => checkIsFavorite(String(b.id)));
          const nonFavorites = cityFiltered.filter(b => !checkIsFavorite(String(b.id)));
          const shuffledNonFavorites = shuffleArray(nonFavorites);
          const orderedBusinesses = [...favorites, ...shuffledNonFavorites];
          
          setRealBusinesses(orderedBusinesses.slice(0, 4));
        } else {
          setRealBusinesses([]);
        }
      } catch (error) {
        logger.error('Error fetching real businesses:', error);
        setRealBusinesses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRealBusinesses();
  }, [cityCtx.userCities, cityCtx.isAdminOrMod]);

  const handleFavoriteToggle = (id: number) => {
    if (!user) {
      toast({
        title: 'Login necessário',
        description: 'Você precisa estar logado para favoritar comércios.',
        variant: 'destructive',
      });
      return;
    }
    
    onFavoriteToggle(id);
  };

  return (
    <section className="mb-8" style={{ minHeight: '280px' }}>
      <SectionHeader title="Comércios" delay="0.2s" showViewAll={true} viewAllUrl="/businesses" />
      <div className="grid grid-cols-2 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, index) => (
            <div key={index} className="bg-muted rounded-lg h-52 animate-pulse" />
          ))
        ) : realBusinesses.length > 0 ? (
          realBusinesses.map((business, index) => (
            <BusinessCard 
              key={`${business.id}-${index}`} 
              business={business} 
              index={index} 
              isFavorite={isFavorite(business.id.toString())}
              onFavoriteToggle={handleFavoriteToggle}
              showAccessButton={false}
            />
          ))
        ) : (
          <div className="col-span-2 text-center py-6 text-muted-foreground">
            Nenhum comércio encontrado
          </div>
        )}
      </div>
    </section>
  );
};

export default BusinessSection;
