
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useAuth } from '@/contexts/AuthContext';
import { Product } from '@/contexts/CartContext';
import { isBusinessOpen } from '@/lib/utils';
import { useBusinessAnalytics } from '@/hooks/useBusinessAnalytics';
import { logger } from '@/utils/logger';

// Mock products data (will be replaced by JSONB data)
const mockProducts: Product[] = [
  {
    id: "1",
    name: "Hambúrguer Artesanal",
    price: 25.90,
    description: "Pão brioche, 150g de carne bovina, queijo cheddar, bacon e molho especial",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
    businessId: 1
  },
  {
    id: "2",
    name: "Batata Frita Grande",
    price: 15.90,
    description: "Batata frita crocante com tempero da casa",
    image: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
    businessId: 1
  },
  {
    id: "3",
    name: "Milkshake de Chocolate",
    price: 18.90,
    description: "Milkshake de chocolate com calda e chantilly",
    image: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
    businessId: 1
  },
  {
    id: "4",
    name: "Combo Família",
    price: 89.90,
    description: "4 hambúrgueres, 2 batatas grandes e 2 refrigerantes",
    image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
    businessId: 1
  },
];

export function useBusinessProfile(id: string | undefined) {
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("products");
  const [cartOpen, setCartOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const { toast } = useToast();
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { user } = useAuth();
  
  const isBusinessFavorite = id ? isFavorite(id) : false;
  
  // Analytics tracking
  const { trackPageView } = useBusinessAnalytics(business?.business_id);

  const refreshBusinessData = () => {
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    const openCartListener = () => {
      setCartOpen(true);
    };
    document.addEventListener('open-cart', openCartListener);
    
    return () => {
      document.removeEventListener('open-cart', openCartListener);
    };
  }, []);

  useEffect(() => {
    const fetchBusinessProfile = async () => {
      try {
        // Tentar buscar por slug primeiro, depois por ID (compatibilidade retroativa)
        const isNumericId = id && !isNaN(parseInt(id));
        
        // Use public view to avoid exposing sensitive data (payment_history, acesso_email, etc.)
        let query = supabase
          .from('business_profiles_public')
          .select('*');
        
        if (isNumericId) {
          // Se for numérico, buscar por ID
          query = query.eq('business_id', parseInt(id || '0'));
        } else {
          // Se não for numérico, buscar por slug
          query = query.eq('slug', id);
        }
        
        const { data, error } = await query.maybeSingle();
          
        if (error) throw error;
        
        if (data) {
          // Get average rating from JSONB field
          const averageRating = (data.ratings as any)?.average || 0;
          
          // Compute open status based on opening hours and manual toggle
          const isOpenByHours = data.opening_hours ? isBusinessOpen(data.opening_hours) : true;
          const computedIsOpen = (data.is_open ?? true) && isOpenByHours;
          
          const businessWithRating = {
            ...data,
            rating: averageRating,
            is_open: computedIsOpen
          };
          
          // Track page view when business data is loaded - pass the ID directly
          setTimeout(() => trackPageView(data.business_id), 100);
          
          setBusiness(businessWithRating);
          logger.log('Business data:', businessWithRating);
        } else {
          // Check if business exists in base table (might be expired or hidden)
          const isNumericCheck = id && !isNaN(parseInt(id));
          let baseQuery = supabase
            .from('business_profiles')
            .select('business_id, name, data_expirar, oculto')
          
          if (isNumericCheck) {
            baseQuery = baseQuery.eq('business_id', parseInt(id || '0'));
          } else {
            baseQuery = baseQuery.eq('slug', id);
          }
          
          const { data: baseData } = await baseQuery.maybeSingle();
          
          if (baseData) {
            const isExpired = baseData.data_expirar && new Date(baseData.data_expirar) < new Date();
            if (isExpired) {
              setError(`O comércio "${baseData.name}" está com a assinatura expirada e temporariamente indisponível.`);
            } else if (baseData.oculto) {
              setError(`O comércio "${baseData.name}" está temporariamente oculto.`);
            } else {
              setError('Negócio não encontrado');
            }
          } else {
            setError('Negócio não encontrado');
          }
        }
      } catch (error: any) {
        logger.error('Error fetching business profile:', error);
        setError(error.message || 'Erro ao carregar o perfil do negócio');
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchBusinessProfile();
    }
  }, [id, toast, refreshKey]);
  
  const handleFavoriteToggle = async () => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para adicionar aos favoritos.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }
    
    if (!business) return;
    
    if (isBusinessFavorite) {
      await removeFavorite(id!);
      toast({
        title: "Removido dos favoritos",
        description: `${business.name} foi removido dos seus favoritos.`,
        duration: 3000,
      });
    } else {
      await addFavorite({
        id: id!,
        title: business.name,
        description: business.category,
        image: business.cover_image || '',
        avatarUrl: business.avatar_url,
        coverImage: business.cover_image,
        type: 'business'
      });
      toast({
        title: "Adicionado aos favoritos",
        description: `${business.name} foi adicionado aos seus favoritos.`,
        duration: 3000,
      });
    }
  };

  const handleCallWhatsApp = () => {
    if (business?.whatsapp) {
      const phoneNumber = business.whatsapp.replace(/\D/g, '');
      window.open(`https://wa.me/55${phoneNumber}`, '_blank');
    }
  };

  const handleRatingUpdate = (newRating: number) => {
    if (business) {
      setBusiness({
        ...business,
        rating: newRating
      });
    }
  };
  
  const getBusinessProducts = (): Product[] => {
    if (!business?.products) return [];
    
    return business.products
      .map((p: any) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.images?.[0] || p.image_url || p.image,
        image_url: p.images?.[0] || p.image_url || p.image,
        images: p.images,
        description: p.description,
        category: p.category,
        in_stock: p.in_stock,
        on_promotion: p.on_promotion,
        original_price: p.original_price,
        businessId: business?.business_id || 0
      }))
      .sort((a, b) => {
        if (a.on_promotion && !b.on_promotion) return -1;
        if (!a.on_promotion && b.on_promotion) return 1;
        return 0;
      });
  };

  return {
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
    products: getBusinessProducts()
  };
}
