import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Plus } from 'lucide-react';
import { useCart, Product } from '@/contexts/CartContext';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import ImageLightbox from '@/components/common/ImageLightbox';
import { useCartSound } from '@/hooks/useCartSound';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { id: businessId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { playAddToCartSound } = useCartSound();
  const [imageError, setImageError] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [isPulsing, setIsPulsing] = useState(false);

  
  const handleAddToCart = () => {
    addToCart(product);
    playAddToCartSound();
    setIsPulsing(true);
    setTimeout(() => setIsPulsing(false), 600);
    toast({
      title: "Produto adicionado",
      description: `${product.name} foi adicionado ao seu carrinho`,
      duration: 500,
      className: "animate-slide-in-right data-[state=closed]:animate-slide-out-right",
    });
  };

  // Get all available images
  const productImages = product.images || (product.image_url ? [product.image_url] : product.image ? [product.image] : []);
  const hasMultipleImages = productImages.length > 1;

  const handleImageClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    setSelectedImageIndex(index);
    setIsZoomOpen(true);
  };

  const handleCardClick = () => {
    navigate(`/c/${businessId}/produto/${product.id}`);
  };

  // Update carousel index
  React.useEffect(() => {
    if (!carouselApi) return;
    
    carouselApi.on("select", () => {
      setCarouselIndex(carouselApi.selectedScrollSnap());
    });
  }, [carouselApi]);
  
  return (
    <>
      <div 
        className={`bg-card rounded-lg shadow overflow-hidden flex flex-col border transition-all duration-300 cursor-pointer hover:shadow-lg ${
          product.on_promotion 
            ? 'border-red-500 ring-2 ring-red-500/20' 
            : 'border-border'
        }`}
        onClick={handleCardClick}
      >
        {productImages.length > 0 && !imageError ? (
          <div className="h-32 bg-muted relative group">
            {product.on_promotion && (
              <div className="absolute top-2 left-2 z-10 bg-red-600 text-white px-2 py-1 rounded-md text-xs font-bold shadow-lg flex items-center gap-1 animate-pulse">
                🔥 PROMOÇÃO
              </div>
            )}
            {hasMultipleImages ? (
              <div className="relative">
                <Carousel 
                  className="w-full h-full"
                  setApi={setCarouselApi}
                >
                  <CarouselContent className="h-32">
                    {productImages.map((imgUrl, index) => (
                      <CarouselItem key={index} className="h-32">
                        <img 
                          src={imgUrl} 
                          alt={`${product.name} - ${index + 1}`}
                          className="w-full h-full object-cover cursor-zoom-in hover:opacity-90 transition-opacity"
                          onClick={(e) => handleImageClick(e, index)}
                          onError={(e) => {
                            if (index === productImages.length - 1) {
                              setImageError(true);
                            }
                          }}
                        />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <CarouselPrevious className="left-2" />
                    <CarouselNext className="right-2" />
                  </div>
                </Carousel>
                {/* Indicadores de pontos */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                  {productImages.map((_, index) => (
                    <div
                      key={index}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        index === carouselIndex 
                          ? 'bg-white w-4 shadow-lg' 
                          : 'bg-white/50 w-1.5'
                      }`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <img 
                src={productImages[0]} 
                alt={product.name} 
                className="w-full h-full object-cover cursor-zoom-in hover:opacity-90 transition-opacity"
                onClick={(e) => handleImageClick(e, 0)}
                onError={() => setImageError(true)}
              />
            )}
          </div>
        ) : (
          <div className="h-32 bg-muted flex items-center justify-center">
            <span className="text-muted-foreground text-sm">Sem imagem</span>
          </div>
        )}
        
        <div className="p-3 flex-1 flex flex-col">
          <h3 className="font-medium text-sm line-clamp-2 mb-1 text-foreground">{product.name}</h3>
          <p className="text-muted-foreground text-xs line-clamp-2 mb-2 flex-1">
            {product.description || "Sem descrição"}
          </p>
          <div className="flex items-center justify-between mt-auto">
            <div className="flex flex-col gap-0.5">
              {product.on_promotion && product.original_price && (
                <>
                  <span className="text-xs text-muted-foreground line-through">
                    {formatCurrency(product.original_price)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-green-600 dark:text-green-500">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded">
                      -{Math.round(((product.original_price - product.price) / product.original_price) * 100)}%
                    </span>
                  </div>
                </>
              )}
              {!product.on_promotion && (
                <span className="font-bold text-primary">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
            <Button
              size="sm" 
              variant="ghost"
              className={`h-8 w-8 p-0 ${isPulsing ? 'animate-pulse' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handleAddToCart();
              }}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <ImageLightbox
        images={productImages}
        initialIndex={selectedImageIndex}
        alt={product.name}
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        productName={product.name}
      />
    </>
  );
};

export default ProductCard;
