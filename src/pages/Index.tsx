import { lazy, Suspense, useState } from 'react';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from "@/components/ui/skeleton";
import BottomNavigation from '../components/BottomNavigation';
import ScrollToTop from '../components/ScrollToTop';
import { useUserAvatar } from '@/hooks/useUserAvatar';
import { useSEO } from '@/hooks/useSEO';
import { useHomeData } from '@/hooks/useHomeData';
import LazySection from '../components/common/LazySection';
import AnimatedSection from '../components/common/AnimatedSection';

import BusinessSection from '../components/home/BusinessSection';
import DriversSection, { VehicleFilter } from '../components/home/DriversSection';

const RandomAdvertisement = lazy(() => import('../components/home/RandomAdvertisement'));
const PharmacyShiftSection = lazy(() => import('../components/home/PharmacyShiftSection'));
const HomeBusScheduleSection = lazy(() => import('../components/home/HomeBusScheduleSection'));
const UsersSection = lazy(() => import('../components/home/UsersSection'));
const NewsSection = lazy(() => import('../components/home/NewsSection'));
const SellItemsSection = lazy(() => import('../components/home/SellItemsSection'));

const Index = () => {
  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>('all');
  const { user } = useAuth();
  const { avatarUrl } = useUserAvatar(user?.id);
  const { businesses, isLoadingBusinesses, handleFavoriteToggle, isFavorite } = useHomeData();

  useSEO({
    title: undefined,
    description: 'Divulga Caratinga — sua plataforma digital completa de Piedade de Caratinga-MG. Encontre comércios, serviços, motoristas e muito mais.',
    keywords: 'divulga caratinga, piedade de caratinga, caratinga, minas gerais, comércios, serviços, motoristas, compras online, comunidade',
    url: '/',
  });

  return (
    <div className="min-h-screen pb-20">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <Header userName={user?.name || "Usuário"} avatarUrl={avatarUrl} />
        <SearchBar />
        <AnimatedSection delay={0}>
          <Suspense fallback={<div className="mb-8 mt-4" style={{ minHeight: '200px' }}><Skeleton className="h-44 w-full rounded-xl" /></div>}>
            <RandomAdvertisement />
          </Suspense>
        </AnimatedSection>
        <AnimatedSection delay={0.1}>
          {isLoadingBusinesses ? (
            <div style={{ minHeight: '280px' }}>
              <Skeleton className="h-64 w-full rounded-xl mb-8" />
            </div>
          ) : (
            <BusinessSection 
              businesses={businesses} 
              isFavorite={isFavorite} 
              onFavoriteToggle={handleFavoriteToggle} 
            />
          )}
        </AnimatedSection>
        <AnimatedSection delay={0.05}>
          <Suspense fallback={null}>
            <PharmacyShiftSection />
          </Suspense>
        </AnimatedSection>
        <AnimatedSection delay={0.05}>
          <Suspense fallback={<div className="mb-6" style={{ minHeight: '280px' }}><Skeleton className="h-48 w-full rounded-xl" /></div>}>
            <HomeBusScheduleSection />
          </Suspense>
        </AnimatedSection>
        <AnimatedSection>
          <DriversSection vehicleFilter={vehicleFilter} setVehicleFilter={setVehicleFilter} />
        </AnimatedSection>
        {user && (
          <AnimatedSection>
            <LazySection minHeight="280px" className="mb-6">
              <UsersSection />
            </LazySection>
          </AnimatedSection>
        )}
        <AnimatedSection>
          <LazySection minHeight="280px" className="mb-6">
            <NewsSection />
          </LazySection>
        </AnimatedSection>
        <AnimatedSection>
          <LazySection minHeight="280px" className="mb-6">
            <SellItemsSection />
          </LazySection>
        </AnimatedSection>
      </main>
      <ScrollToTop />
      <BottomNavigation />
    </div>
  );
};

export default Index;
