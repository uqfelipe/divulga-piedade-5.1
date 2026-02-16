import React, { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import RatingStars from './RatingStars';
import OptimizedImage from '@/components/common/OptimizedImage';

interface Business {
  id: number;
  name: string;
  category: string;
  categoryLabel: string;
  rating: number;
  distance?: string;
  image: string;
  is_open?: boolean;
  avatar_url?: string;
  cover_image?: string;
  slug?: string;
}

interface BusinessCardProps {
  business: Business;
  index: number;
  isFavorite: boolean;
  onFavoriteToggle: (id: number) => void;
  showAccessButton?: boolean;
}

const BusinessCard: React.FC<BusinessCardProps> = memo(({
  business,
  index,
  isFavorite,
  onFavoriteToggle,
  showAccessButton = false
}) => {
  const navigate = useNavigate();
  
  const handleCardClick = useCallback(() => {
    const identifier = business.slug || business.id;
    navigate(`/c/${identifier}`);
  }, [business.slug, business.id, navigate]);
  
  const handleFavoriteClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onFavoriteToggle(business.id);
  }, [business.id, onFavoriteToggle]);

  return (
    <Card 
      className="overflow-hidden transition-shadow duration-200 animate-fade-in hover:shadow-md cursor-pointer flex flex-col"
      onClick={handleCardClick}
    >
      <div className="relative h-24 bg-muted">
        {/* Cover image with shimmer */}
        <OptimizedImage 
          src={business.cover_image || business.image} 
          alt={business.name}
          className="w-full h-full"
          containerClassName="h-full"
          clickable={false}
          type="card"
        />
        
        {/* Avatar in the center bottom */}
        {business.avatar_url && (
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 z-10">
            <Avatar className="w-14 h-14 border-2 border-background shadow-sm">
              <AvatarImage src={business.avatar_url} alt={business.name} />
              <AvatarFallback>{business.name.charAt(0)}</AvatarFallback>
            </Avatar>
          </div>
        )}
        
        <button 
          onClick={handleFavoriteClick} 
          className="absolute top-2 right-2 p-1.5 bg-background/80 backdrop-blur-sm rounded-full active:scale-95 transition-transform z-10"
          aria-label={isFavorite ? `Remover ${business.name} dos favoritos` : `Adicionar ${business.name} aos favoritos`}
        >
          <Heart size={16} className={isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'} />
        </button>
      </div>
      
      <CardContent className={`p-3 flex-1 flex flex-col justify-center ${business.avatar_url ? 'pt-8' : ''}`}>
        <div className="flex flex-col gap-1 items-center">
          <h3 className="font-semibold text-sm line-clamp-2 text-center min-h-[2.5rem] leading-tight">
            {business.name}
          </h3>
          
          <Badge 
            variant={business.is_open ? "success" : "secondary"} 
            className={`text-xs py-0.5 px-2 ${!business.is_open ? 'bg-muted text-muted-foreground' : ''}`}
          >
            {business.is_open ? "Aberto" : "Fechado"}
          </Badge>
          
          <div className="flex items-center justify-center gap-1 mt-1">
            <RatingStars rating={business.rating} size={14} />
            <span className="text-sm font-semibold">
              {business.rating.toFixed(1)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

BusinessCard.displayName = 'BusinessCard';

export default BusinessCard;
