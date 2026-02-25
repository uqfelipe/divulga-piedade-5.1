
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/utils/logger';
import { parseCityFromDb } from '@/utils/cityHelpers';
import { shouldShowSellItem } from '@/utils/sellItemCityFilter';

export interface SellItem {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  image?: string; // Para compatibilidade com componentes existentes
  seller_id: string;
  seller_name: string;
  seller_username?: string;
  seller_avatar: string | null;
  seller_is_verified?: boolean;
  location: string;
  date: string;
  item_type: 'sell' | 'trade' | 'donate';
  is_active: boolean;
  created_at: string;
  updated_at: string;
  whatsapp?: string | null;
  seller?: string; // Para compatibilidade com componentes existentes
  is_sold?: boolean;
  city?: string[] | null;
}

export const useSellItems = () => {
  const [items, setItems] = useState<SellItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);

        // Buscar cidades e role do usuário logado
        let userCities: string[] = [];
        let isAdminOrMod = false;
        if (user) {
          const [sensitiveRes, roleRes] = await Promise.all([
            supabase.rpc('get_my_sensitive_profile_data'),
            supabase.from('user_roles').select('role').eq('user_id', user.id),
          ]);
          if (sensitiveRes.data) {
            const data = sensitiveRes.data as Record<string, unknown>;
            userCities = parseCityFromDb(data.city);
          }
          isAdminOrMod = roleRes.data?.some(r => r.role === 'admin' || r.role === 'moderator') || false;
        }
        
        const { data, error: fetchError } = await supabase
          .from('sell_items')
          .select('*')
          .eq('is_active', true)
          .eq('is_sold', false)
          .order('created_at', { ascending: false });
        
        if (fetchError) {
          logger.error('Erro completo ao buscar itens:', fetchError);
          throw fetchError;
        }
        
        if (data && data.length > 0) {
          // Buscar perfis dos vendedores
          const sellerIds = [...new Set(data.map(item => item.user_id).filter(Boolean))];
          let profilesMap = new Map();
          
          if (sellerIds.length > 0) {
            // Use public view to avoid exposing sensitive data
            const { data: profilesData } = await supabase
              .from('profiles_public')
              .select('id, username, name, avatar_url, is_verified')
              .in('id', sellerIds);
              
            if (profilesData) {
              profilesData.forEach(profile => {
                profilesMap.set(profile.id, profile);
              });
            }
          }
          
          // Process the data with profiles
          const processedData = data.map(item => {
            const profile = item.user_id ? profilesMap.get(item.user_id) : null;
            return {
              ...item,
              id: item.id,
              image: item.images && item.images.length > 0 ? item.images[0] : null,
              seller: item.seller_name,
              // 🎯 Usar avatar mais recente do perfil
              seller_avatar: profile?.avatar_url || item.seller_avatar,
              seller_username: profile?.username || null,
              seller_is_verified: profile?.is_verified || false,
              date: item.date ? new Date(item.date).toLocaleDateString('pt-BR') : '',
              item_type: (item.item_type as 'sell' | 'trade' | 'donate') || 'sell'
            };
          }) as SellItem[];
          
          // Filtrar por cidade do usuário
          const filteredData = processedData.filter(item =>
            shouldShowSellItem(item.city, item.seller_id, userCities, user?.id || null, isAdminOrMod)
          );
          
          setItems(filteredData);
        } else {
          setItems([]);
        }
      } catch (err) {
        logger.error('Error fetching sell items:', err);
        setError('Não foi possível carregar os itens à venda. Por favor, tente novamente mais tarde.');
        toast({
          title: "Erro",
          description: 'Falha ao carregar os itens à venda',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [toast]);

  // Função para adicionar um novo item à venda
  const addItem = (newItem: SellItem) => {
    setItems(prevItems => [newItem, ...prevItems]);
  };

  // Função para criar um novo item à venda
  const createSellItem = async (itemData: Omit<SellItem, 'id' | 'seller_id' | 'seller_name' | 'seller_avatar' | 'date' | 'created_at' | 'updated_at'>) => {
    if (!user) {
      toast({
        title: 'Erro',
        description: 'Você precisa estar logado para criar um anúncio',
        variant: 'destructive',
      });
      return null;
    }

    try {
      // Buscar dados do perfil
      const { data: profileData } = await supabase
        .from('profiles')
        .select('avatar_url, name')
        .eq('id', user.id)
        .single();

      // Ensure price is 0 for donate items
      const finalPrice = itemData.item_type === 'donate' ? 0 : itemData.price;

      const newItem = {
        ...itemData,
        price: finalPrice,
        user_id: user.id,
        seller_id: user.id,
        seller_name: profileData?.name || user.name || user.email?.split('@')[0] || 'Anônimo',
        seller_avatar: profileData?.avatar_url || null,
      };

      const { data, error } = await supabase
        .from('sell_items')
        .insert([newItem])
        .select();

      if (error) {
        logger.error('Erro completo do Supabase:', error);
        throw error;
      }

      if (data && data.length > 0) {
        const processedItem = {
          ...data[0],
          image: data[0].images[0],
          seller: data[0].seller_name,
          date: new Date(data[0].date).toLocaleDateString('pt-BR'),
          item_type: (data[0].item_type as 'sell' | 'trade' | 'donate')
        } as SellItem;

        addItem(processedItem);
        return processedItem;
      }
      return null;
    } catch (err) {
      logger.error('Error creating sell item:', err);
      toast({
        title: 'Erro',
        description: 'Não foi possível criar o anúncio',
        variant: 'destructive',
      });
      return null;
    }
  };

  // Função para excluir um item à venda
  const deleteItem = async (itemId: string) => {
    try {
      // Verificar se o usuário atual é o vendedor do item
      const { data: itemData } = await supabase
        .from('sell_items')
        .select('seller_id, images')
        .eq('id', itemId)
        .single();
      
      if (!user) {
        toast({
          title: 'Erro',
          description: 'Você precisa estar logado para excluir anúncios',
          variant: 'destructive',
        });
        return false;
      }

      // Check if user is admin via user_roles table
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      const isAdmin = !!roleData;
      
      if (itemData && user.id !== itemData.seller_id && !isAdmin) {
        toast({
          title: 'Erro',
          description: 'Você não tem permissão para excluir este anúncio',
          variant: 'destructive',
        });
        return false;
      }
      
      const { error } = await supabase
        .from('sell_items')
        .delete()
        .eq('id', itemId);
      
      if (error) {
        throw error;
      }
      
      // Remover o item do estado
      setItems(prevItems => prevItems.filter(item => item.id !== itemId));
      
      // Deletar as imagens do storage se existirem
      if (itemData?.images && itemData.images.length > 0) {
        const { deleteStorageImages } = await import('@/utils/storageHelpers');
        await deleteStorageImages(itemData.images);
      }
      
      toast({
        title: 'Sucesso',
        description: 'Anúncio excluído com sucesso',
      });
      
      return true;
    } catch (err) {
      logger.error('Error deleting sell item:', err);
      toast({
        title: 'Erro',
        description: 'Não foi possível excluir o anúncio',
        variant: 'destructive',
      });
      return false;
    }
  };

  // Função para filtrar itens por termo de busca
  const filterItems = (searchTerm: string) => {
    if (!searchTerm.trim()) {
      return items;
    }
    
    const term = searchTerm.toLowerCase().trim();
    return items.filter(
      item => 
        (item.title?.toLowerCase() || '').includes(term) || 
        (item.description?.toLowerCase() || '').includes(term) ||
        (item.seller_name?.toLowerCase() || '').includes(term) ||
        (item.location?.toLowerCase() || '').includes(term)
    );
  };

  // Funções para ordenar itens
  const filterByLatest = () => {
    const sorted = [...items].sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return dateB - dateA;
    });
    setItems(sorted);
  };

  const filterByOldest = () => {
    const sorted = [...items].sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return dateA - dateB;
    });
    setItems(sorted);
  };

  const filterByPriceLow = () => {
    const sorted = [...items].sort((a, b) => a.price - b.price);
    setItems(sorted);
  };

  const filterByPriceHigh = () => {
    const sorted = [...items].sort((a, b) => b.price - a.price);
    setItems(sorted);
  };

  // Function to update a sell item
  const updateItem = async (itemId: string, updatedData: Partial<SellItem>) => {
    try {
      if (!user) {
        toast({ title: 'Erro', description: 'Você precisa estar logado', variant: 'destructive' });
        return false;
      }

      const itemToUpdate = items.find(i => i.id === itemId);
      
      // Check if admin/moderator
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);
      const isAdminOrMod = roleData?.some(r => r.role === 'admin' || r.role === 'moderator');
      
      if (itemToUpdate?.seller_id && user.id !== itemToUpdate.seller_id && !isAdminOrMod) {
        toast({
          title: 'Erro',
          description: 'Você não tem permissão para editar este item',
          variant: 'destructive',
        });
        return false;
      }
      
      const { error } = await supabase
        .from('sell_items')
        .update(updatedData)
        .eq('id', itemId);
      
      if (error) {
        throw error;
      }
      
      // Update the item in the state
      setItems(prevItems => 
        prevItems.map(item => 
          item.id === itemId 
            ? { ...item, ...updatedData }
            : item
        )
      );
      
      toast({
        title: 'Sucesso',
        description: 'Item atualizado com sucesso',
      });
      
      return true;
    } catch (err) {
      logger.error('Error updating item:', err);
      toast({
        title: 'Erro',
        description: 'Não foi possível atualizar o item',
        variant: 'destructive',
      });
      return false;
    }
  };

  // Função para marcar como vendido
  const markAsSold = async (itemId: string) => {
    try {
      if (!user) {
        toast({ title: 'Erro', description: 'Você precisa estar logado', variant: 'destructive' });
        return false;
      }

      const { error } = await supabase
        .from('sell_items')
        .update({ is_sold: true })
        .eq('id', itemId);

      if (error) throw error;

      const item = items.find(i => i.id === itemId);
      const label = item?.item_type === 'trade' ? 'trocado' : item?.item_type === 'donate' ? 'doado' : 'vendido';

      setItems(prev => prev.filter(item => item.id !== itemId));

      toast({ title: 'Sucesso', description: `Anúncio marcado como ${label}!` });
      return true;
    } catch (err) {
      logger.error('Error marking as sold:', err);
      toast({ title: 'Erro', description: 'Não foi possível atualizar o anúncio', variant: 'destructive' });
      return false;
    }
  };

  // Function to hide/show a sell item (admin only)
  const hideItem = async (itemId: string, hide: boolean) => {
    try {
      if (!user) {
        toast({
          title: 'Erro',
          description: 'Você precisa estar logado',
          variant: 'destructive',
        });
        return false;
      }

      // Check if user has admin or moderator role
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const isAdminOrMod = roleData?.some(r => 
        r.role === 'admin' || r.role === 'moderator'
      );
      
      if (!isAdminOrMod) {
        toast({
          title: 'Erro',
          description: 'Apenas administradores podem ocultar anúncios',
          variant: 'destructive',
        });
        return false;
      }
      
      const { error } = await supabase
        .from('sell_items')
        .update({ is_active: !hide })
        .eq('id', itemId);
      
      if (error) {
        throw error;
      }
      
      // Update local state - if hiding, remove from list; if showing, update is_active
      if (hide) {
        setItems(prev => prev.filter(item => item.id !== itemId));
      } else {
        setItems(prev => prev.map(item => 
          item.id === itemId ? { ...item, is_active: true } : item
        ));
      }
      
      toast({
        title: 'Sucesso',
        description: hide ? 'Anúncio ocultado' : 'Anúncio visível novamente',
      });
      
      return true;
    } catch (err) {
      logger.error('Error hiding sell item:', err);
      toast({
        title: 'Erro',
        description: 'Não foi possível alterar a visibilidade do anúncio',
        variant: 'destructive',
      });
      return false;
    }
  };

  return {
    items,
    loading,
    error,
    filterItems,
    filterByLatest,
    filterByOldest,
    filterByPriceLow,
    filterByPriceHigh,
    addItem,
    createSellItem,
    deleteItem,
    updateItem,
    hideItem,
    markAsSold,
  };
};

export default useSellItems;
