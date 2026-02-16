import { lazy, Suspense, useState } from 'react';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import { games } from '../assets/data';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from "@/components/ui/skeleton";
import BottomNavigation from '../components/BottomNavigation';
import ScrollToTop from '../components/ScrollToTop';
import { useUserAvatar } from '@/hooks/useUserAvatar';
import { useSEO } from '@/hooks/useSEO';
import { useHomeData } from '@/hooks/useHomeData';
import LazySection from '../components/common/LazySection';

import BusinessSection from '../components/home/BusinessSection';
import DriversSection, { VehicleFilter } from '../components/home/DriversSection';

const RandomAdvertisement = lazy(() => import('../components/home/RandomAdvertisement'));
const PharmacyShiftSection = lazy(() => import('../components/home/PharmacyShiftSection'));
const HomeBusScheduleSection = lazy(() => import('../components/home/HomeBusScheduleSection'));
const GamesSection = lazy(() => import('../components/home/GamesSection'));
const UsersSection = lazy(() => import('../components/home/UsersSection'));
const NewsSection = lazy(() => import('../components/home/NewsSection'));
const PostsSection = lazy(() => import('../components/home/PostsSection'));
const SellItemsSection = lazy(() => import('../components/home/SellItemsSection'));

const SectionSkeleton = () => (
  <div className="mb-8">
    <Skeleton className="h-6 w-36 mb-4" />
    <div className="grid grid-cols-2 gap-4">
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </div>
  </div>
);

const Index = () => {
  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>('all');
  const { user } = useAuth();
  const { avatarUrl } = useUserAvatar(user?.id);
  const { businesses, isLoadingBusinesses, handleFavoriteToggle, isFavorite } = useHomeData();

  useSEO({
    title: undefined,
    description: 'Divulga Piedade — sua plataforma digital completa de Piedade de Caratinga-MG. Encontre comércios, serviços, motoristas e muito mais.',
    keywords: 'divulga piedade, piedade de caratinga, caratinga, minas gerais, comércios, serviços, motoristas, compras online, comunidade',
    url: '/',
  });

  return (
    <div className="min-h-screen pb-20">
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Header userName={user?.user_metadata?.name || "Usuário"} avatarUrl={avatarUrl} />
        <SearchBar />
        <Suspense fallback={<div className="mb-8 mt-4" style={{ minHeight: '200px' }}><Skeleton className="h-44 w-full rounded-xl" /></div>}>
          <RandomAdvertisement />
        </Suspense>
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
        <Suspense fallback={null}>
          <PharmacyShiftSection />
        </Suspense>
        <Suspense fallback={<div className="mb-6" style={{ minHeight: '280px' }}><Skeleton className="h-48 w-full rounded-xl" /></div>}>
          <HomeBusScheduleSection />
        </Suspense>
        <DriversSection vehicleFilter={vehicleFilter} setVehicleFilter={setVehicleFilter} />
        <LazySection minHeight="200px" className="mb-6">
          <GamesSection games={games} />
        </LazySection>
        {user && (
          <LazySection minHeight="280px" className="mb-6">
            <UsersSection />
          </LazySection>
        )}
        <LazySection minHeight="280px" className="mb-6">
          <NewsSection />
        </LazySection>
        <LazySection minHeight="280px" className="mb-6">
          <PostsSection />
        </LazySection>
        <LazySection minHeight="280px" className="mb-6">
          <SellItemsSection />
        </LazySection>
      </main>
      <ScrollToTop />
      <BottomNavigation />
    </div>
  );
};

export default Index;
