import React from 'react';
import SectionHeader from '../SectionHeader';
import BusinessCard from '../businesses/BusinessCard';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { HomeBusinessItem } from '@/hooks/useHomeData';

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
        {businesses.length > 0 ? (
          businesses.map((business, index) => (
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
