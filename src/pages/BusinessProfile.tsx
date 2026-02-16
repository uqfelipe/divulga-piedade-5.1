
import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import LoadingScreen from '@/components/common/LoadingScreen';
import CartDrawer from '@/components/businesses/CartDrawer';
import { CartProvider } from '@/contexts/CartContext';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import BusinessCartWrapper from '@/components/businesses/BusinessCartWrapper';
import BusinessJsonLd from '@/components/businesses/BusinessJsonLd';

// Import the new components
import BusinessProfileHeader from '@/components/businesses/profile/BusinessProfileHeader';
import BusinessProfileTabs from '@/components/businesses/profile/BusinessProfileTabs';
import FloatingCartButton from '@/components/businesses/FloatingCartButton';

const BusinessProfile = () => {
  const { id } = useParams<{ id: string }>();
  const {
    business,
    loading,
    error,
    activeSection,
    setActiveSection,
    cartOpen,
    setCartOpen,
    isBusinessFavorite,
    handleFavoriteToggle,
    handleCallWhatsApp,
    handleRatingUpdate,
    refreshBusinessData,
    products
  } = useBusinessProfile(id);
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header title="Perfil do Comércio" showBackButton />
        <div className="p-4 flex flex-col items-center justify-center h-[70vh]">
          <h2 className="text-lg font-medium text-red-500">Erro</h2>
          <p className="text-muted-foreground">{error}</p>
          <Button variant="outline" className="mt-4" onClick={() => window.history.back()}>
            Voltar
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }
  
  return (
    <CartProvider>
      <BusinessCartWrapper businessId={business?.business_id}>
        {business && <BusinessJsonLd business={business} />}
        <div className="min-h-screen bg-background pb-20">
          <Header title="Divulga Piedade" showBackButton backTo="/" />
          
          <BusinessProfileHeader 
            business={business}
            isBusinessFavorite={isBusinessFavorite}
            handleFavoriteToggle={handleFavoriteToggle}
            handleCallWhatsApp={handleCallWhatsApp}
            handleRatingUpdate={handleRatingUpdate}
            id={id || '0'}
          />
          
          <BusinessProfileTabs 
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            business={business}
            products={products}
            handleRatingUpdate={handleRatingUpdate}
            onResponseAdded={refreshBusinessData}
          />
          
          {/* Remove the duplicate products section that was causing the issue */}
          
          <CartDrawer 
            open={cartOpen} 
            onClose={() => setCartOpen(false)}
            businessName={business?.name || ''}
            businessId={business?.business_id} 
          />
          
          <FloatingCartButton />
          
          <BottomNavigation />
        </div>
      </BusinessCartWrapper>
    </CartProvider>
  );
};

export default BusinessProfile;
