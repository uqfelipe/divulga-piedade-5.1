import { useAuth } from '@/contexts/AuthContext';
import { useFavorites, FavoriteItem } from '@/contexts/FavoritesContext';
import { useToast } from '@/hooks/use-toast';
import { useOfflineAction } from '@/hooks/useOfflineAction';
import { isOnline } from '@/utils/offlineActions';

export const useFavoriteToggle = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { executeWithOfflineSupport } = useOfflineAction();

  const toggleFavorite = async (item: FavoriteItem, itemId: string) => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para adicionar aos favoritos.",
        variant: "destructive",
        duration: 3000,
      });
      return false;
    }

    const isCurrentlyFavorite = isFavorite(itemId);

    // Online action
    const performOnlineAction = async (): Promise<boolean> => {
      if (isCurrentlyFavorite) {
        await removeFavorite(itemId);
        toast({
          title: "Removido dos favoritos",
          description: "Item removido dos seus favoritos com sucesso.",
          duration: 3000,
        });
        return false;
      } else {
        await addFavorite(item);
        toast({
          title: "Adicionado aos favoritos",
          description: "Item adicionado aos seus favoritos com sucesso.",
          duration: 3000,
        });
        return true;
      }
    };

    // If online, execute normally
    if (isOnline()) {
      return performOnlineAction();
    }

    // If offline, save to IndexedDB
    const result = await executeWithOfflineSupport(
      performOnlineAction,
      {
        type: 'favorite',
        action: isCurrentlyFavorite ? 'delete' : 'insert',
        table: 'user_favorites',
        data: isCurrentlyFavorite 
          ? { item_id: itemId, user_id: user.id }
          : { ...item, item_id: item.id, user_id: user.id, item_type: item.type },
        userId: user.id
      }
    );

    return !isCurrentlyFavorite && result.success;
  };

  return {
    toggleFavorite,
    isFavorite
  };
};
