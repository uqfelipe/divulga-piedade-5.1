
import React from 'react';
import { Heart, Tag, FileText, Store, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { getOptimizedImageUrl } from '@/utils/imageOptimization';
import { PollDisplay } from '@/components/posts/PostCard/PollDisplay';

interface FavoriteItem {
  id: string;
  type: string;
  seller?: string;
  date?: string;
  title: string;
  price?: number;
  description: string;
  location?: string;
  image: string;
  author?: string;
  authorAvatar?: string;
  avatarUrl?: string;
  coverImage?: string;
  hasPoll?: boolean;
  pollQuestion?: string;
  pollOptions?: string[];
}

interface FavoriteCardProps {
  item: FavoriteItem;
  onRemove: (id: string) => void;
}

const FavoriteCard: React.FC<FavoriteCardProps> = ({ item, onRemove }) => {
  const navigate = useNavigate();
  const [imageError, setImageError] = React.useState(false);
  
  // Icon display based on item type
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'sell-item': return <Tag className="h-4 w-4" />;
      case 'post': return <FileText className="h-4 w-4" />;
      case 'business': return <Store className="h-4 w-4" />;
      default: return <Heart className="h-4 w-4" />;
    }
  };
  
  // Label display based on item type
  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'sell-item': return 'À venda';
      case 'post': return 'Postagem';
      case 'business': return 'Comércio';
      default: return 'Item';
    }
  };

  // Navigate to item page based on type
  const handleNavigateToItem = () => {
    switch (item.type) {
      case 'sell-item':
        // Navigate to sell-items page with item ID as query parameter
        navigate(`/sell-items?highlightItem=${item.id}`);
        break;
      case 'post':
        navigate(`/posts?post=${item.id}`);
        break;
      case 'business':
        navigate(`/c/${item.id}`);
        break;
      default:
        console.log('Unknown item type:', item.type);
    }
  };

  // Get the display name (seller or author)
  const displayName = item.seller || item.author || 'Comércio';
  
  // Use avatarUrl for businesses, otherwise authorAvatar
  const avatarImage = item.type === 'business' && item.avatarUrl
    ? getOptimizedImageUrl(item.avatarUrl)
    : item.authorAvatar 
    ? getOptimizedImageUrl(item.authorAvatar)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`;

  // For businesses, use cover image if available, otherwise fall back to image
  // Always apply getOptimizedImageUrl for consistency
  const rawImage = item.type === 'business' && item.coverImage
    ? item.coverImage
    : item.image;

  const mainImage = getOptimizedImageUrl(rawImage);

  // Check if the item has a valid image
  const hasValidImage = mainImage && mainImage.trim() !== '' && !mainImage.includes('undefined') && !imageError;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="p-4 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src={avatarImage} alt={displayName} />
              <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-xs text-muted-foreground">{item.date || 'Favorito'}</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs flex items-center gap-1">
            {getTypeIcon(item.type)}
            <span>{getTypeLabel(item.type)}</span>
          </Badge>
        </div>
        
        <div 
          className="px-4 pb-2 cursor-pointer" 
          onClick={handleNavigateToItem}
        >
          <h3 className="font-bold text-lg mb-1">{item.title}</h3>
          {item.type === 'sell-item' && item.price !== undefined && (
            <p className="text-xl font-semibold text-primary mb-2">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(item.price)}
            </p>
          )}
          <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
          
          {item.location && (
            <div className="flex items-center text-xs text-muted-foreground mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 mr-1"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>{item.location}</span>
            </div>
          )}
          
          {item.hasPoll && item.pollQuestion && item.pollOptions && item.pollOptions.length > 0 && (
            <div className="mb-3 border-t pt-3">
              <PollDisplay 
                postId={item.id}
                question={item.pollQuestion}
                options={item.pollOptions}
              />
            </div>
          )}
        </div>
        
        {hasValidImage && (
          <div 
            className="relative pb-[56.25%] bg-slate-100 cursor-pointer"
            onClick={handleNavigateToItem}
          >
            <img 
              src={mainImage} 
              alt={item.title}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          </div>
        )}
        
        <div className="p-2 flex justify-between border-t">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleNavigateToItem}
            className="gap-2"
          >
            Acessar
            <ArrowRight className="h-4 w-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={(e) => {
              e.stopPropagation();
              onRemove(item.id);
            }}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Heart className="h-4 w-4 mr-2 fill-current" />
            Remover
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default FavoriteCard;
