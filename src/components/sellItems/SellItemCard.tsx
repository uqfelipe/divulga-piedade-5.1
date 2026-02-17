import React, { useState, memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Trash2, MessageCircle, Flag, Edit, ShieldAlert, EyeOff, CheckCircle, RotateCcw } from 'lucide-react';
import { SellItem } from '@/hooks/useSellItems';
import { 
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useFavorites } from '@/contexts/FavoritesContext';
import ImageLightbox from '@/components/common/ImageLightbox';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { RoleBadge } from '@/components/common/RoleBadge';
import { useSellItemReport } from '@/hooks/reactions/useSellItemReport';
import { useUserRole } from '@/hooks/useUserRole';
import { useUserRoleById } from '@/hooks/useUserRoleById';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ElegantAlert from '@/components/common/ElegantAlert';

interface SellItemCardProps {
  item: SellItem & { seller_whatsapp?: string | null };
  onDeleteItem?: (itemId: string) => Promise<boolean>;
  onHideItem?: (itemId: string, hide: boolean) => Promise<boolean>;
  onMarkAsSold?: (itemId: string) => Promise<boolean>;
  onMarkAsAvailable?: (itemId: string) => Promise<boolean>;
  isSoldView?: boolean;
}

const SellItemCard: React.FC<SellItemCardProps> = memo(({ item, onDeleteItem, onHideItem, onMarkAsSold, onMarkAsAvailable, isSoldView }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { reportItem } = useSellItemReport(item.id, user?.id);
  const { isAdmin, isModerator } = useUserRole();
  const isAdminOrMod = isAdmin || isModerator;
  const { isAdmin: isSellerAdmin, isModerator: isSellerModerator } = useUserRoleById(item.seller_id || undefined);
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const [isMarkingSold, setIsMarkingSold] = useState(false);
  const [isMarkingAvailable, setIsMarkingAvailable] = useState(false);
  const [isFavorited, setIsFavorited] = useState(() => isFavorite(item.id));
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showWhatsAppWarning, setShowWhatsAppWarning] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [showHideAlert, setShowHideAlert] = useState(false);
  const [showSoldAlert, setShowSoldAlert] = useState(false);
  const [showAvailableAlert, setShowAvailableAlert] = useState(false);
  
  const isOwner = user && user.id === item.seller_id;
  const canEdit = isOwner || isAdminOrMod;
  const canHide = isAdminOrMod && onHideItem;
  
  // Priority: item.whatsapp (per-listing) > seller_whatsapp (from profile)
  const sellerWhatsapp = item.whatsapp || (item as any).seller_whatsapp || null;
  
  const formatPrice = useCallback((price: number) => {
    return price.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }, []);
  
  const handleDelete = useCallback(async () => {
    if (!onDeleteItem) return;
    
    setIsDeleting(true);
    try {
      const success = await onDeleteItem(item.id);
      if (success) {
        setShowDeleteAlert(false);
        toast({
          title: "Anúncio excluído",
          description: "Seu anúncio foi removido com sucesso.",
        });
      }
    } catch (error) {
      console.error("Erro ao excluir anúncio:", error);
      setIsDeleting(false);
    }
  }, [onDeleteItem, item.id, toast]);

  const handleHide = useCallback(async () => {
    if (!onHideItem) return;
    
    setIsHiding(true);
    try {
      await onHideItem(item.id, true);
    } finally {
      setIsHiding(false);
    }
  }, [onHideItem, item.id]);

  const handleMarkAsSold = useCallback(async () => {
    if (!onMarkAsSold) return;
    setIsMarkingSold(true);
    try {
      const success = await onMarkAsSold(item.id);
      if (success) {
        setShowSoldAlert(false);
      }
    } finally {
      setIsMarkingSold(false);
    }
  }, [onMarkAsSold, item.id]);

  const handleMarkAsAvailable = useCallback(async () => {
    if (!onMarkAsAvailable) return;
    setIsMarkingAvailable(true);
    try {
      const success = await onMarkAsAvailable(item.id);
      if (success) {
        setShowAvailableAlert(false);
      }
    } finally {
      setIsMarkingAvailable(false);
    }
  }, [onMarkAsAvailable, item.id]);
  
  const handleToggleFavorite = useCallback(() => {
    if (isFavorited) {
      removeFavorite(item.id);
      setIsFavorited(false);
      toast({ 
        title: "Removido dos favoritos",
        description: "Item removido dos seus favoritos",
      });
    } else {
      const favoriteItem = {
        type: 'sell-item' as const,
        id: item.id,
        title: item.title,
        description: item.description,
        price: item.price,
        images: item.images,
        image: item.images && item.images.length > 0 ? item.images[0] : "",
        seller_id: item.seller_id,
        seller_name: item.seller_name,
        seller: item.seller_name,
        authorAvatar: item.seller_avatar,
        location: item.location,
        date: item.date,
        item_type: item.item_type
      };
      
      addFavorite(favoriteItem);
      setIsFavorited(true);
      toast({ 
        title: "Adicionado aos favoritos",
        description: "Item adicionado aos seus favoritos",
      });
    }
  }, [isFavorited, item, addFavorite, removeFavorite, toast]);
  
  const handleImageClick = useCallback((image: string) => {
    setSelectedImage(image);
  }, []);

  const handleNavigateToProfile = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.seller_id) return;
    
    if (item.seller_username) {
      navigate(`/u/${item.seller_username}`);
    } else {
      navigate(`/user/${item.seller_id}`);
    }
  }, [item.seller_id, item.seller_username, navigate]);
  
  const handleContactWhatsapp = useCallback(() => {
    if (!sellerWhatsapp) {
      toast({
        title: "Informação indisponível",
        description: "O vendedor não possui WhatsApp cadastrado.",
        variant: "destructive",
      });
      return;
    }
    
    setShowWhatsAppWarning(true);
  }, [sellerWhatsapp, toast]);
  
  const proceedToWhatsApp = useCallback(() => {
    if (!sellerWhatsapp) return;
    
    let formattedWhatsapp = sellerWhatsapp.replace(/\D/g, '');
    
    if (!formattedWhatsapp.startsWith('55')) {
      formattedWhatsapp = '55' + formattedWhatsapp;
    }
    
    let messageText = '';
    const sellerRef = item.seller_username ? `@${item.seller_username}` : item.seller_name;
    
    if (item.item_type === 'sell') {
      messageText = `Olá, ${sellerRef}! Vi seu anúncio na Divulga Piedade sobre o ${item.title} por ${formatPrice(item.price)}. Ele ainda está disponível?`;
    } else if (item.item_type === 'trade') {
      messageText = `Olá, ${sellerRef}! Encontrei seu anúncio de troca na Divulga Piedade sobre o ${item.title}. Ele ainda está disponível para troca?`;
    } else if (item.item_type === 'donate') {
      messageText = `Olá, ${sellerRef}! Vi seu anúncio de doação na Divulga Piedade sobre o ${item.title}. Ele ainda está disponível?`;
    }
    
    const message = encodeURIComponent(messageText);
    
    window.open(`https://wa.me/${formattedWhatsapp}?text=${message}`, '_blank');
    setShowWhatsAppWarning(false);
  }, [sellerWhatsapp, item, formatPrice]);
  
  const handleReport = useCallback(() => {
    reportItem();
  }, [reportItem]);
  
  const itemTypeLabels = {
    sell: "À Venda",
    trade: "Para Troca",
    donate: "Doação"
  };
  
  const itemTypeColors = {
    sell: "bg-green-500",
    trade: "bg-blue-500",
    donate: "bg-divulga-cyan"
  };
  
  const isSold = item.is_sold || isSoldView;
  
  const soldLabel = item.item_type === 'trade' ? 'Trocado' : item.item_type === 'donate' ? 'Doado' : 'Vendido';
  const soldLabelUpper = soldLabel.toUpperCase();
  
  return (
    <Card className="overflow-hidden border border-border">
      <CardContent className="p-0">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar 
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleNavigateToProfile}
            >
              <AvatarImage src={item.seller_avatar || undefined} alt={item.seller_name} />
              <AvatarFallback>{item.seller_name?.charAt(0) || '?'}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-1 flex-wrap">
                <p 
                  className="font-semibold cursor-pointer hover:underline"
                  onClick={handleNavigateToProfile}
                >
                  {item.seller_name}
                </p>
                {item.seller_is_verified && <VerifiedBadge size={14} />}
                {(isSellerAdmin || isSellerModerator) && (
                  <RoleBadge role={isSellerAdmin ? 'admin' : 'moderator'} size="sm" showIcon={true} />
                )}
              </div>
              {item.seller_username && (
                <p className="text-xs text-muted-foreground">@{item.seller_username}</p>
              )}
              <p className="text-xs text-muted-foreground">{item.date} • {item.location}</p>
            </div>
          </div>
          
          <div className="flex items-center">
            {!canEdit && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 mr-1">
                    <Flag className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleReport}>
                    <Flag className="h-4 w-4 mr-2" />
                    Denunciar anúncio
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            {canEdit && !isSold && (
              <div className="flex gap-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => navigate(`/sell-items/${item.id}/edit`)}
                  title="Editar"
                >
                  <Edit className="h-4 w-4 text-blue-500" />
                </Button>
                {isAdminOrMod && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8" 
                    title="Excluir"
                    onClick={() => setShowDeleteAlert(true)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                )}
              </div>
            )}
            {isSold && (
              <div className="flex items-center gap-1">
                {isAdminOrMod && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8" 
                    title="Excluir"
                    onClick={() => setShowDeleteAlert(true)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                )}
                <Badge variant="secondary" className="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400">
                  {soldLabel}
                </Badge>
              </div>
            )}
          </div>
        </div>
        
        {item.images && item.images.length > 0 && (
          <Carousel className="w-full">
            <CarouselContent>
              {item.images.map((img, idx) => (
                <CarouselItem key={idx}>
                  <div 
                    className="relative pb-[75%] bg-muted cursor-pointer overflow-hidden"
                    onClick={() => handleImageClick(img)}
                  >
                    {/* Shimmer skeleton */}
                    <div className="absolute inset-0 image-skeleton" />
                    <img 
                      src={img} 
                      alt={`${item.title} - Imagem ${idx + 1}`} 
                      className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
                      loading="lazy"
                      onLoad={(e) => {
                        e.currentTarget.style.opacity = '1';
                        const skeleton = e.currentTarget.previousElementSibling as HTMLElement;
                        if (skeleton) skeleton.style.display = 'none';
                      }}
                      style={{ opacity: 0 }}
                    />
                    {isSold && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                         <span className="text-5xl font-extrabold text-red-500/60 tracking-widest select-none -rotate-[30deg] uppercase" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.18)' }}>
                          {soldLabelUpper}
                        </span>
                      </div>
                    )}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {item.images.length > 1 && (
              <>
                <CarouselPrevious className="left-2" />
                <CarouselNext className="right-2" />
              </>
            )}
          </Carousel>
        )}
        
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-semibold">{item.title}</h3>
            <Badge className={`${itemTypeColors[item.item_type]} text-white whitespace-nowrap`}>
              {itemTypeLabels[item.item_type]}
            </Badge>
          </div>
          
          <p className="text-muted-foreground mb-2 line-clamp-3">{item.description}</p>
          
          {item.item_type !== 'donate' && (
            <p className="text-xl font-bold text-green-600 mt-3">
              {formatPrice(item.price)}
            </p>
          )}
        </div>
      </CardContent>
      
      {!isSold && (
        <CardFooter className="px-4 py-3 flex justify-between items-center border-t border-border">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-muted-foreground hover:text-red-500 active:scale-95 transition-all"
            onClick={handleToggleFavorite}
          >
            <Heart className={`h-4 w-4 mr-1 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
            {isFavorited ? 'Favoritado' : 'Favoritar'}
          </Button>
          
          <div className="flex items-center gap-2">
            {!isOwner && (
              <Button 
                variant="default" 
                size="sm"
                onClick={handleContactWhatsapp}
                className="active:scale-95 transition-transform"
              >
                <MessageCircle className="h-4 w-4 mr-1" />
                Chamar WhatsApp
              </Button>
            )}
            {(isOwner || isAdminOrMod) && onMarkAsSold && (
              <Button 
                variant="outline" 
                size="sm"
                className="border-green-500/50 text-green-600 hover:bg-green-500/10 hover:text-green-600 dark:text-green-400 dark:hover:text-green-400 active:scale-95 transition-all gap-1.5"
                onClick={() => setShowSoldAlert(true)}
              >
                <CheckCircle className="h-4 w-4" />
                Marcar {soldLabel}
              </Button>
            )}
          </div>
        </CardFooter>
      )}

      {isSold && (isOwner || isAdminOrMod) && onMarkAsAvailable && (
        <CardFooter className="px-4 py-3 flex justify-center items-center border-t border-border">
          <Button 
            variant="outline" 
            size="sm"
            className="border-blue-500/50 text-blue-600 hover:bg-blue-500/10 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-400 active:scale-95 transition-all gap-1.5"
            onClick={() => setShowAvailableAlert(true)}
          >
            <RotateCcw className="h-4 w-4" />
            Colocar à venda novamente
          </Button>
        </CardFooter>
      )}

      {selectedImage && (
        <ImageLightbox
          images={item.images || [selectedImage]}
          initialIndex={item.images?.indexOf(selectedImage) || 0}
          alt={item.title}
          isOpen={!!selectedImage}
          onClose={() => setSelectedImage(null)}
          productName={item.title}
        />
      )}
      
      <ElegantAlert
        isOpen={showDeleteAlert}
        onClose={() => setShowDeleteAlert(false)}
        onConfirm={handleDelete}
        type="error"
        title="Excluir anúncio"
        message="Tem certeza que deseja excluir este anúncio? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        isLoading={isDeleting}
      />
      
      <ElegantAlert
        isOpen={showHideAlert}
        onClose={() => setShowHideAlert(false)}
        onConfirm={handleHide}
        type="warning"
        title="Ocultar anúncio"
        message="Tem certeza que deseja ocultar este anúncio? Ele ficará invisível para usuários comuns."
        confirmText="Ocultar"
        cancelText="Cancelar"
        isLoading={isHiding}
      />

      <ElegantAlert
        isOpen={showSoldAlert}
        onClose={() => setShowSoldAlert(false)}
        onConfirm={handleMarkAsSold}
        type="warning"
        title={`Marcar como ${soldLabel.toLowerCase()}`}
        message={`Tem certeza que deseja marcar este anúncio como ${soldLabel.toLowerCase()}? Ele não aparecerá mais no feed público.`}
        confirmText={`Marcar como ${soldLabel}`}
        cancelText="Cancelar"
        isLoading={isMarkingSold}
      />

      <ElegantAlert
        isOpen={showAvailableAlert}
        onClose={() => setShowAvailableAlert(false)}
        onConfirm={handleMarkAsAvailable}
        type="info"
        title="Colocar à venda novamente"
        message="Deseja reativar este anúncio? Ele voltará a aparecer no feed público."
        confirmText="Sim, reativar"
        cancelText="Cancelar"
        isLoading={isMarkingAvailable}
      />

      <Dialog open={showWhatsAppWarning} onOpenChange={setShowWhatsAppWarning}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950">
              <ShieldAlert className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <DialogTitle className="text-center text-xl">Aviso de Segurança</DialogTitle>
            <DialogDescription className="text-center text-base space-y-4 pt-2">
              <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                <p className="font-semibold text-foreground">
                  A Divulga Piedade é apenas uma plataforma de divulgação.
                </p>
                <p className="text-muted-foreground">
                  Não nos responsabilizamos por transações entre usuários. Todas as negociações são de responsabilidade exclusiva do comprador e vendedor.
                </p>
              </div>
              <p className="font-medium text-amber-600 dark:text-amber-400 flex items-center justify-center gap-2">
                <ShieldAlert className="h-4 w-4" />
                Em caso de dúvida, não prossiga com a negociação!
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2 sm:flex-row">
            <Button 
              variant="outline" 
              onClick={() => setShowWhatsAppWarning(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button 
              onClick={proceedToWhatsApp}
              className="flex-1 bg-green-600 hover:bg-green-700 active:scale-95 transition-transform"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Prosseguir para WhatsApp
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
});

SellItemCard.displayName = 'SellItemCard';

export default SellItemCard;
