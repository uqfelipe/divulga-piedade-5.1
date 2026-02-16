import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Package, Tag, CheckCircle2, XCircle, ArrowLeft, X, ArrowUp } from 'lucide-react';
import { Product } from '@/contexts/CartContext';
import { formatCurrency } from '@/lib/utils';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Separator } from '@/components/ui/separator';
import ImageLightbox from '@/components/common/ImageLightbox';

interface ProductDetailsModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: () => void;
}

const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const productImages = product.images || (product.image_url ? [product.image_url] : product.image ? [product.image] : []);
  const hasMultipleImages = productImages.length > 1;

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setIsLightboxOpen(true);
  };

  const handleScrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current) {
        const scrollTop = scrollContainerRef.current.scrollTop;
        setShowScrollTop(scrollTop > 300);
      }
    };

    const container = scrollContainerRef.current;
    container?.addEventListener('scroll', handleScroll);

    return () => container?.removeEventListener('scroll', handleScroll);
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        ref={scrollContainerRef}
        className="w-screen h-screen max-w-none max-h-none overflow-y-auto p-0 gap-0 m-0 rounded-none animate-in fade-in-0 slide-in-from-bottom-4 duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        <div className="relative">
          {/* Header */}
          <div className="sticky top-0 z-50 bg-background/98 backdrop-blur-md border-b border-border animate-fade-in">
            <div className="flex items-center gap-3 px-4 py-4 h-20">
              <Button
                onClick={onClose}
                size="icon"
                variant="ghost"
                className="h-10 w-10 rounded-full flex-shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-lg font-bold truncate flex-1 text-center px-2">Detalhes do Produto</h1>
              <Button
                onClick={onClose}
                size="icon"
                variant="ghost"
                className="h-10 w-10 rounded-full flex-shrink-0 bg-red-500 hover:bg-red-600 text-white"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
          
          {/* Product Images - Full Width Hero */}
          {productImages.length > 0 && (
            <div className="relative w-full -mt-1">
              {hasMultipleImages ? (
                <Carousel className="w-full">
                  <CarouselContent>
                    {productImages.map((imgUrl, index) => (
                      <CarouselItem key={index}>
                        <div className="aspect-[16/10] relative overflow-hidden bg-muted cursor-pointer" onClick={() => handleImageClick(index)}>
                          <img
                            src={imgUrl}
                            alt={`${product.name} - ${index + 1}`}
                            className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="left-4" />
                  <CarouselNext className="right-4" />
                </Carousel>
              ) : (
                <div className="aspect-[16/10] relative overflow-hidden bg-muted cursor-pointer" onClick={() => handleImageClick(0)}>
                  <img
                    src={productImages[0]}
                    alt={product.name}
                    className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                  />
                </div>
              )}
            </div>
          )}

          {/* Promotion Banner */}
          {product.on_promotion && product.original_price && (
            <div className="bg-red-600 text-white p-4 -mt-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🔥</span>
                  <div>
                    <p className="font-bold text-lg">Produto em Promoção!</p>
                    <p className="text-sm opacity-90">
                      Economize {formatCurrency(product.original_price - product.price)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
                    <span className="text-2xl font-bold">
                      -{Math.round(((product.original_price - product.price) / product.original_price) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Content Container */}
          <div className="p-6 space-y-5">
            {/* Product Header */}
            <div className="space-y-4">
              <div className="space-y-3">
                <h1 className="text-2xl md:text-3xl font-bold leading-tight text-foreground">{product.name}</h1>
                
                <div className="flex items-center gap-2 flex-wrap">
                  {product.category && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                      <Tag className="h-3.5 w-3.5" />
                      <span className="text-sm font-medium">{product.category}</span>
                    </div>
                  )}
                  
                  {/* Stock Status Badge */}
                  {product.in_stock !== undefined && (
                    <>
                      {product.in_stock ? (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-500 border border-green-500/20">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span className="text-sm font-medium">Em estoque</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20">
                          <XCircle className="h-3.5 w-3.5" />
                          <span className="text-sm font-medium">Fora de estoque</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Price and CTA Section */}
            <div className={`rounded-lg p-3 space-y-2 border ${
              product.on_promotion 
                ? 'bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/20 border-green-200 dark:border-green-800' 
                : 'bg-gradient-to-br from-primary/5 to-primary/10 border-primary/10'
            }`}>
              <div className="flex flex-col gap-1">
                {product.on_promotion && product.original_price ? (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm text-muted-foreground line-through">
                        {formatCurrency(product.original_price)}
                      </span>
                      <span className="text-xs font-semibold bg-green-600 text-white px-2 py-0.5 rounded">
                        -{Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Preço promocional:</span>
                      <span className="text-2xl font-bold text-green-600 dark:text-green-500">
                        {formatCurrency(product.price)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Preço:</span>
                    <span className="text-xl font-bold text-primary">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                )}
              </div>
              
              <Button 
                onClick={onAddToCart} 
                size="sm"
                className="w-full gap-1.5 font-medium"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar ao carrinho
              </Button>
            </div>

            <Separator />

            {/* Product Description */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-lg text-foreground">Sobre o produto</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-sm">
                {product.description || "Sem descrição disponível para este produto."}
              </p>
            </div>
          </div>
        </div>

        {/* Scroll to Top Button */}
        {showScrollTop && (
          <Button
            onClick={handleScrollToTop}
            size="icon"
            className="fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground animate-fade-in"
          >
            <ArrowUp className="h-5 w-5" />
          </Button>
        )}
      </DialogContent>

      <ImageLightbox
        images={productImages}
        initialIndex={selectedImageIndex}
        alt={product.name}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        productName={product.name}
      />
    </Dialog>
  );
};

export default ProductDetailsModal;
