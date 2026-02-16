import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

export interface FavoriteItem {
  id: string;
  title: string;
  description: string;
  price?: number;
  image: string;
  seller?: string;
  date?: string;
  location?: string;
  type: 'sell-item' | 'post' | 'business';
  author?: string;
  content?: string;
  authorAvatar?: string;
  avatarUrl?: string;
  coverImage?: string;
  hasPoll?: boolean;
  pollQuestion?: string;
  pollOptions?: string[];
}

interface FavoritesContextType {
  favorites: FavoriteItem[];
  addFavorite: (item: FavoriteItem) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  isLoading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user && !hasFetched) {
      fetchUserFavorites();
      setHasFetched(true);
    } else if (!user) {
      setFavorites([]);
      setHasFetched(false);
    }
  }, [user, hasFetched]);

  const fetchUserFavorites = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('user_favorites')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        logger.error('Error fetching favorites:', error);
        toast({
          title: 'Error fetching favorites',
          description: error.message,
          variant: 'destructive',
        });
        return;
      }
      
      const favoriteItems: FavoriteItem[] = data.map(item => ({
        id: item.item_id,
        title: item.title,
        description: item.description || '',
        price: item.price,
        image: item.image,
        seller: item.seller,
        date: item.date,
        location: item.location,
        type: item.item_type as 'sell-item' | 'post' | 'business',
        author: item.author,
        content: item.content,
        authorAvatar: item.author_avatar,
        avatarUrl: item.avatar_url,
        coverImage: item.cover_image,
        hasPoll: item.has_poll || false,
        pollQuestion: item.poll_question || '',
        pollOptions: item.poll_options || [],
      }));
      
      setFavorites(favoriteItems);
    } catch (err) {
      logger.error('Unexpected error fetching favorites:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const addFavorite = useCallback(async (item: FavoriteItem) => {
    if (!user) {
      toast({
        title: 'Login required',
        description: 'You need to be logged in to add favorites.',
        variant: 'destructive',
      });
      return;
    }
    
    if (favorites.some(f => f.id === item.id)) return;
    
    try {
      const { error } = await supabase
        .from('user_favorites')
        .insert({
          user_id: user.id,
          item_id: item.id,
          item_type: item.type,
          title: item.title,
          description: item.description,
          price: item.price,
          image: item.image,
          seller: item.seller,
          date: item.date,
          location: item.location,
          author: item.author,
          content: item.content,
          author_avatar: item.authorAvatar,
          avatar_url: item.avatarUrl,
          cover_image: item.coverImage,
          has_poll: item.hasPoll,
          poll_question: item.pollQuestion,
          poll_options: item.pollOptions,
        });
      
      if (error) {
        logger.error('Error adding favorite:', error);
        toast({
          title: 'Error adding favorite',
          description: error.message,
          variant: 'destructive',
        });
        return;
      }
      
      setFavorites(prev => [...prev, item]);
    } catch (err) {
      logger.error('Unexpected error adding favorite:', err);
    }
  }, [user, favorites, toast]);

  const removeFavorite = useCallback(async (id: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('user_favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('item_id', id);
      
      if (error) {
        logger.error('Error removing favorite:', error);
        toast({
          title: 'Error removing favorite',
          description: error.message,
          variant: 'destructive',
        });
        return;
      }
      
      setFavorites(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      logger.error('Unexpected error removing favorite:', err);
    }
  }, [user, toast]);

  const isFavorite = useCallback((id: string) => {
    return favorites.some(item => item.id === id);
  }, [favorites]);

  // Memoizar o value do context para evitar re-renders desnecessários
  const value = useMemo(() => ({ 
    favorites, 
    addFavorite, 
    removeFavorite, 
    isFavorite, 
    isLoading 
  }), [favorites, addFavorite, removeFavorite, isFavorite, isLoading]);

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
