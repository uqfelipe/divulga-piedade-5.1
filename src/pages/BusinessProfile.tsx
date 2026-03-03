
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Store, ArrowLeft } from 'lucide-react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import LoadingScreen from '@/components/common/LoadingScreen';
import CartDrawer from '@/components/businesses/CartDrawer';
import { useBusinessProfile } from '@/hooks/useBusinessProfile';
import { useCart } from '@/contexts/CartContext';
import BusinessCartWrapper from '@/components/businesses/BusinessCartWrapper';
import BusinessJsonLd from '@/components/businesses/BusinessJsonLd';
import { useSEO } from '@/hooks/useSEO';

// Import the new components
import BusinessProfileHeader from '@/components/businesses/profile/BusinessProfileHeader';
import BusinessProfileTabs from '@/components/businesses/profile/BusinessProfileTabs';
import FloatingCartButton from '@/components/businesses/FloatingCartButton';

const BusinessProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { setActiveBusinessId } = useCart();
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

  useSEO({
    title: business?.name,
    description: business?.description?.substring(0, 160) || `${business?.name} - ${business?.category || 'Comércio'} em Caratinga`,
    image: business?.cover_image || business?.avatar_url || undefined,
    url: `/c/${business?.slug || id}`,
    type: 'place',
  });

  React.useEffect(() => {
    if (business?.business_id) {
      setActiveBusinessId(business.business_id);
    }
  }, [business?.business_id, setActiveBusinessId]);

  if (loading) {
    return <LoadingScreen />;
  }
  
  if (error) {
    const isExpired = error.includes('assinatura expirada');
    const isHidden = error.includes('temporariamente oculto');
    
    return (
      <div className="min-h-screen bg-background">
        <Header title="Perfil do Comércio" showBackButton />
        <div className="p-6 flex flex-col items-center justify-center h-[70vh] text-center">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-5">
            {isExpired ? (
              <AlertTriangle className="w-10 h-10 text-amber-500" />
            ) : isHidden ? (
              <Store className="w-10 h-10 text-muted-foreground" />
            ) : (
              <Store className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
          
          <h2 className="text-xl font-semibold text-foreground mb-2">
            {isExpired ? 'Comércio Indisponível' : isHidden ? 'Comércio Oculto' : 'Não Encontrado'}
          </h2>
          
          <p className="text-muted-foreground text-sm max-w-xs mb-6 leading-relaxed">
            {error}
          </p>
          
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }
  
  return (
      <BusinessCartWrapper businessId={business?.business_id}>
        {business && <BusinessJsonLd business={business} />}
        <div className="min-h-screen bg-background pb-20">
          <Header title="Divulga Caratinga" showBackButton backTo="/" />
          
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
  );
};

export default BusinessProfile;
