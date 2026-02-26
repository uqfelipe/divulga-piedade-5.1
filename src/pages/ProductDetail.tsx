import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Plus, Package, Tag, CheckCircle2, XCircle, ArrowLeft, ArrowUp, ShoppingCart } from 'lucide-react';
import { Product, useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/lib/utils';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Separator } from '@/components/ui/separator';
import ImageLightbox from '@/components/common/ImageLightbox';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useCartSound } from '@/hooks/useCartSound';
import { Badge } from '@/components/ui/badge';

interface ProductWithRelated {
  product: Product;
  businessName: string;
  businessSlug: string;
  relatedProducts: Product[];
}

const fetchProduct = async (businessId: string, productId: string): Promise<ProductWithRelated | null> => {
  // Get business info with products from business_profiles_public
  const { data: business, error: businessError } = await supabase
    .from('business_profiles_public')
    .select('business_id, name, slug, products')
    .eq('slug', businessId)
    .maybeSingle();

  if (businessError || !business) return null;

  // Find the product in the products array
  const products = (business.products as any[]) || [];
  const productData = products.find((p: any) => p.id === productId);

  if (!productData) return null;

  // Get related products - prioritize same category
  const currentProductCategory = productData.category?.toLowerCase();
  const otherProducts = products.filter((p: any) => p.id !== productId);
  
  // Sort: same category first, then others
  const sortedProducts = otherProducts.sort((a: any, b: any) => {
    const aMatch = a.category?.toLowerCase() === currentProductCategory ? 0 : 1;
    const bMatch = b.category?.toLowerCase() === currentProductCategory ? 0 : 1;
    return aMatch - bMatch;
  });

  const relatedProducts = sortedProducts
    .slice(0, 4)
    .map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: parseFloat(p.price) || 0,
      image: p.images?.[0] || p.image_url,
      image_url: p.images?.[0] || p.image_url,
      images: p.images,
      category: p.category,
      in_stock: p.in_stock,
      on_promotion: p.on_promotion,
      original_price: p.original_price ? parseFloat(p.original_price) : undefined,
      businessId: business.business_id,
    }));

  return {
    product: {
      id: productData.id,
      name: productData.name,
      description: productData.description,
      price: parseFloat(productData.price) || 0,
      image: productData.images?.[0] || productData.image_url,
      image_url: productData.images?.[0] || productData.image_url,
      images: productData.images,
      category: productData.category,
      in_stock: productData.in_stock,
      on_promotion: productData.on_promotion,
      original_price: productData.original_price ? parseFloat(productData.original_price) : undefined,
      businessId: business.business_id,
    },
    businessName: business.name,
    businessSlug: business.slug || businessId,
    relatedProducts,
  };
};

const ProductDetailContent: React.FC = () => {
  const { businessId, productId } = useParams<{ businessId: string; productId: string }>();
  const navigate = useNavigate();
  const { addToCart, getItemsCount, getTotal, setActiveBusinessId } = useCart();
  const { toast } = useToast();
  const { playAddToCartSound } = useCartSound();
  
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', businessId, productId],
    queryFn: () => fetchProduct(businessId!, productId!),
    enabled: !!businessId && !!productId,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  useEffect(() => {
    if (data?.product?.businessId) {
      setActiveBusinessId(data.product.businessId);
    }
  }, [data?.product?.businessId, setActiveBusinessId]);

  const product = data?.product;
  const businessName = data?.businessName;
  const businessSlug = data?.businessSlug;
  const relatedProducts = data?.relatedProducts || [];

  const productImages = product?.images || (product?.image_url ? [product.image_url] : product?.image ? [product.image] : []);
  const hasMultipleImages = productImages.length > 1;
  const itemsCount = getItemsCount();
  const totalPrice = getTotal();

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setIsLightboxOpen(true);
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (productToAdd?: Product) => {
    const targetProduct = productToAdd || product;
    if (!targetProduct) return;
    addToCart(targetProduct);
    playAddToCartSound();
    toast({
      title: "Produto adicionado",
      description: `${targetProduct.name} foi adicionado ao seu carrinho`,
      duration: 500,
    });
  };

  const handleProductClick = (relatedProductId: string) => {
    navigate(`/c/${businessSlug || businessId}/produto/${relatedProductId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    navigate(`/c/${businessSlug || businessId}`);
  };

  const handleViewCart = () => {
    navigate(`/c/${businessSlug || businessId}`);
    // The cart will open via event dispatch
    setTimeout(() => {
      document.dispatchEvent(new CustomEvent('open-cart'));
    }, 300);
  };

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-50 bg-background/98 backdrop-blur-md border-b border-border">
          <div className="flex items-center gap-3 px-4 py-4 h-16">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-6 flex-1" />
          </div>
        </div>
        <Skeleton className="w-full aspect-[16/10]" />
        <div className="p-6 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <Package className="h-16 w-16 text-muted-foreground mb-4" />
        <h1 className="text-xl font-bold text-foreground mb-2">Produto não encontrado</h1>
        <p className="text-muted-foreground text-center mb-6">
          O produto que você está procurando não existe ou foi removido.
        </p>
        <Button onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar para o comércio
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/98 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3 px-4 py-4 h-16">
          <Button
            onClick={handleBack}
            size="icon"
            variant="ghost"
            className="h-10 w-10 rounded-full flex-shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold truncate text-foreground">{product.name}</h1>
            {businessName && (
              <p className="text-xs text-muted-foreground truncate">{businessName}</p>
            )}
          </div>
        </div>
      </div>

      {/* Product Images */}
      {productImages.length > 0 && (
        <div className="relative w-full">
          {hasMultipleImages ? (
            <Carousel className="w-full">
              <CarouselContent>
                {productImages.map((imgUrl: string, index: number) => (
                  <CarouselItem key={index}>
                    <div 
                      className="aspect-[16/10] relative overflow-hidden bg-muted cursor-pointer" 
                      onClick={() => handleImageClick(index)}
                    >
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
            <div 
              className="aspect-[16/10] relative overflow-hidden bg-muted cursor-pointer" 
              onClick={() => handleImageClick(0)}
            >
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
        <div className="bg-red-600 text-white p-4">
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

      {/* Content */}
      <div className="p-6 space-y-5 pb-24">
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
            onClick={() => handleAddToCart()} 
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

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <>
            <Separator />
            <div className="space-y-4">
              <h3 className="font-semibold text-lg text-foreground">Outros produtos</h3>
              <div className="grid grid-cols-2 gap-3">
                {relatedProducts.map((relatedProduct) => (
                  <div
                    key={relatedProduct.id}
                    className="bg-card rounded-lg shadow overflow-hidden border border-border cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => handleProductClick(relatedProduct.id)}
                  >
                    {relatedProduct.image_url && (
                      <div className="h-24 bg-muted relative">
                        {relatedProduct.on_promotion && (
                          <div className="absolute top-1 left-1 z-10 bg-red-600 text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
                            🔥 PROMO
                          </div>
                        )}
                        <img
                          src={relatedProduct.image_url}
                          alt={relatedProduct.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-2">
                      <h4 className="font-medium text-xs line-clamp-2 mb-1 text-foreground">
                        {relatedProduct.name}
                      </h4>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          {relatedProduct.on_promotion && relatedProduct.original_price ? (
                            <>
                              <span className="text-[10px] text-muted-foreground line-through">
                                {formatCurrency(relatedProduct.original_price)}
                              </span>
                              <span className="text-xs font-bold text-green-600">
                                {formatCurrency(relatedProduct.price)}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs font-bold text-primary">
                              {formatCurrency(relatedProduct.price)}
                            </span>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(relatedProduct);
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <Button
          onClick={handleScrollToTop}
          size="icon"
          className="fixed bottom-20 right-6 z-50 h-12 w-12 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <ArrowUp className="h-5 w-5" />
        </Button>
      )}

      {/* Floating Cart Button */}
      {itemsCount > 0 && (
        <Button
          onClick={handleViewCart}
          size="lg"
          className="fixed bottom-20 right-4 z-50 h-14 px-4 rounded-full shadow-lg animate-scale-in hover:scale-110 transition-transform duration-200"
        >
          <div className="relative mr-2">
            <ShoppingCart className="h-5 w-5 animate-pulse" />
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs font-bold rounded-full"
            >
              {itemsCount}
            </Badge>
          </div>
          <div className="flex flex-col items-start">
            <span className="text-xs font-normal opacity-90">Ver Carrinho</span>
            <span className="text-sm font-bold">
              R$ {totalPrice.toFixed(2)}
            </span>
          </div>
        </Button>
      )}

      {/* Lightbox */}
      <ImageLightbox
        images={productImages}
        initialIndex={selectedImageIndex}
        alt={product.name}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        productName={product.name}
      />
    </div>
  );
};

export default ProductDetailContent;
