
import React, { Suspense, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProductsSection from './ProductsSection';
import InfoSection from './InfoSection';
import PhotosSection from './PhotosSection';
import BusinessRating, { BusinessRatingRef } from '../BusinessRating';
import RatingsSection from '../RatingsSection';
import { cn } from '@/lib/utils';
import { Skeleton } from "@/components/ui/skeleton";

interface BusinessProfileTabsProps {
  business: any;
  products: any[];
  activeSection: string;
  setActiveSection: (section: string) => void;
  handleRatingUpdate: (newRating: number) => void;
  onResponseAdded?: () => void;
  className?: string;
}

// Loading fallback component
const TabContentLoading = () => (
  <div className="space-y-4 p-4">
    <Skeleton className="h-8 w-3/4" />
    <Skeleton className="h-24 w-full" />
    <Skeleton className="h-24 w-full" />
  </div>
);

const BusinessProfileTabs: React.FC<BusinessProfileTabsProps> = ({
  business,
  products,
  activeSection,
  setActiveSection,
  handleRatingUpdate,
  onResponseAdded,
  className
}) => {
  const businessRatingRef = useRef<BusinessRatingRef>(null);

  return (
    <Tabs 
      value={activeSection} 
      onValueChange={setActiveSection}
      className={cn("w-full", className)}
    >
      <TabsList className="grid grid-cols-4 sticky top-0 bg-background z-10">
        <TabsTrigger value="products">Produtos</TabsTrigger>
        <TabsTrigger value="info">Informações</TabsTrigger>
        <TabsTrigger value="photos">Fotos</TabsTrigger>
        <TabsTrigger value="ratings">Avaliações</TabsTrigger>
      </TabsList>
      
      <TabsContent value="products" className="pt-4 px-4">
        <Suspense fallback={<TabContentLoading />}>
          <ProductsSection products={products} />
        </Suspense>
      </TabsContent>
      
      <TabsContent value="info" className="pt-4 px-4">
        <Suspense fallback={<TabContentLoading />}>
          <InfoSection business={business} />
        </Suspense>
      </TabsContent>
      
      <TabsContent value="photos" className="pt-4 px-4">
        <Suspense fallback={<TabContentLoading />}>
          <PhotosSection business={business} />
        </Suspense>
      </TabsContent>

      <TabsContent value="ratings" className="pt-4 px-4 space-y-6">
        <Suspense fallback={<TabContentLoading />}>
          <BusinessRating 
            ref={businessRatingRef}
            businessId={business?.business_id} 
            onRatingUpdate={handleRatingUpdate}
          />
          <RatingsSection 
            businessId={business?.business_id}
            ratings={business?.ratings}
            onResponseAdded={onResponseAdded}
            onEditReview={() => {
              // Primeiro ativa o modo de edição
              businessRatingRef.current?.enterEditMode();
              
              // Depois faz scroll suave
              setTimeout(() => {
                document.getElementById('business-rating-form')?.scrollIntoView({ 
                  behavior: 'smooth',
                  block: 'start'
                });
              }, 100);
            }}
            onDeleteReview={onResponseAdded}
          />
        </Suspense>
      </TabsContent>
    </Tabs>
  );
};

export default BusinessProfileTabs;
