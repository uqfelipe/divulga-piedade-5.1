import React, { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { Heart, ShoppingCart, Camera, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Truck, MessagesSquare } from 'lucide-react';
import BusinessRating from '@/components/businesses/BusinessRating';
import OptimizedImage from '@/components/common/OptimizedImage';
import BusinessImageUploadDialog from '@/components/businesses/BusinessImageUploadDialog';
import { useBusinessImageUpload } from '@/hooks/useBusinessImageUpload';
import { useAuth } from '@/contexts/AuthContext';

interface BusinessProfileHeaderProps {
  business: any;
  isBusinessFavorite: boolean;
  handleFavoriteToggle: () => void;
  handleCallWhatsApp: () => void;
  handleRatingUpdate: (newRating: number) => void;
  id: string;
}

const BusinessProfileHeader: React.FC<BusinessProfileHeaderProps> = ({
  business,
  isBusinessFavorite,
  handleFavoriteToggle,
  handleCallWhatsApp,
  handleRatingUpdate,
  id
}) => {
  const { user } = useAuth();
  const { getItemsCount } = useCart();
  const isOwner = user?.id === business?.user_id;
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false);
  const [coverDialogOpen, setCoverDialogOpen] = useState(false);
  const { uploadAvatar, uploadCover, uploading } = useBusinessImageUpload(
    business?.business_id
  );
  
  const itemsCount = getItemsCount();
  
  // Preferir o status já computado (combina horário + flag manual)
  const isOpen = business?.is_open ?? false;

  const handleShareStore = () => {
    const storeUrl = window.location.href;
    const message = `Confira a loja ${business?.name}! ${storeUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Check if opening hours exist
  const hasOpeningHours = business?.opening_hours && 
    Object.keys(business?.opening_hours || {}).length > 0 &&
    Object.values(business?.opening_hours || {}).some((hours: any) => hours.open && hours.close);

  return (
    <>
      {/* FOTO DE CAPA */}
      <div className="relative w-full aspect-[1000/337] bg-muted">
        {business?.cover_image ? (
          <OptimizedImage 
            src={business.cover_image} 
            alt={business.name}
            containerClassName="w-full h-full"
            className="w-full h-full"
            clickable={false}
            priority={true}
            type="banner"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-muted-foreground">Sem foto de capa</span>
          </div>
        )}
        
        {/* Botões sobrepostos */}
        <div className="absolute top-4 right-4 flex gap-2">
          {isOwner && (
            <Button 
              variant="outline" 
              size="icon" 
              className="h-10 w-10 bg-white/80 backdrop-blur-sm"
              onClick={() => setCoverDialogOpen(true)}
            >
              <Camera className="h-5 w-5" />
            </Button>
          )}
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 bg-white/80 backdrop-blur-sm"
            onClick={handleShareStore}
          >
            <Share2 className="h-5 w-5" />
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            className="h-10 w-10 bg-white/80 backdrop-blur-sm"
            onClick={handleFavoriteToggle}
          >
            <Heart className={`h-5 w-5 ${isBusinessFavorite ? 'fill-primary text-primary' : ''}`} />
          </Button>
        </div>
        
        {/* AVATAR DO NEGÓCIO (sobreposto na capa) */}
        <div className="absolute -bottom-16 left-4">
          <div className="relative">
            <Avatar className="w-32 h-32 border-4 border-background shadow-lg">
              <AvatarImage 
                src={business?.avatar_url} 
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <AvatarFallback className="text-3xl font-bold bg-primary text-primary-foreground flex items-center justify-center">
                {business?.name?.charAt(0) || 'N'}
              </AvatarFallback>
            </Avatar>
            
            {isOwner && (
              <Button
                size="icon"
                variant="secondary"
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full shadow-md"
                onClick={() => setAvatarDialogOpen(true)}
              >
                <Camera className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
      
      {/* INFORMAÇÕES DO NEGÓCIO (com padding para o avatar) */}
      <div className="bg-background pt-20 px-4 pb-4 shadow-md">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{business?.name}</h1>
            </div>
            <div className="flex items-center mt-1 gap-2 flex-wrap">
              <Badge variant="secondary">{business?.category}</Badge>
              {hasOpeningHours ? (
                <Badge 
                  variant={isOpen ? "success" : "destructive"}
                  className="text-xs"
                >
                  {isOpen ? "Aberto agora" : "Fechado agora"}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs">
                  Horários não informados
                </Badge>
              )}
              
              {business?.offers_delivery && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  <Truck className="h-3 w-3 mr-1" />
                  Entrega
                </Badge>
              )}
            </div>
          </div>
          
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 relative"
            onClick={() => document.dispatchEvent(new CustomEvent('open-cart'))}
          >
            <ShoppingCart className="h-5 w-5" />
            {itemsCount > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                {itemsCount}
              </span>
            )}
          </Button>
        </div>
        
        <div className="mt-4">
          <BusinessRating 
            businessId={business?.business_id} 
            onRatingUpdate={handleRatingUpdate}
          />
        </div>
        
        <div className="flex mt-4 gap-2">
          {itemsCount > 0 ? (
            <Button 
              className="flex-1 gap-2" 
              onClick={() => document.dispatchEvent(new CustomEvent('open-cart'))}
            >
              <ShoppingCart className="h-4 w-4" />
              Finalizar Pedido ({itemsCount})
            </Button>
          ) : (
            <Button 
              className="flex-1 gap-2" 
              onClick={handleCallWhatsApp}
              disabled={!business?.phone}
            >
              <MessagesSquare className="h-4 w-4" />
              Chamar WhatsApp
            </Button>
          )}
        </div>
      </div>
      
      {/* Dialogs de Upload */}
      <BusinessImageUploadDialog
        open={avatarDialogOpen}
        onOpenChange={setAvatarDialogOpen}
        type="avatar"
        currentImage={business?.avatar_url}
        businessName={business?.name || ''}
        onUpload={uploadAvatar}
        uploading={uploading}
      />
      
      <BusinessImageUploadDialog
        open={coverDialogOpen}
        onOpenChange={setCoverDialogOpen}
        type="cover"
        currentImage={business?.cover_image}
        businessName={business?.name || ''}
        onUpload={uploadCover}
        uploading={uploading}
      />
    </>
  );
};

export default BusinessProfileHeader;
