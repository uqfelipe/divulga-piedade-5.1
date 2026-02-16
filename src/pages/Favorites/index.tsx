
import React, { useState, Suspense } from 'react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useAuth } from '@/contexts/AuthContext';
import { Heart, Tag, FileText } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EmptyState from './components/EmptyState';
import FavoriteCard from './components/FavoriteCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useRealtimeFavorites } from '@/hooks/realtime';

const Favorites: React.FC = () => {
  const { favorites, removeFavorite, isLoading } = useFavorites();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  
  // Adicionar realtime para favoritos
  useRealtimeFavorites();
  
  // Separate favorites by type
  const sellItems = favorites.filter(item => item.type === 'sell-item');
  const posts = favorites.filter(item => item.type === 'post');
  const businesses = favorites.filter(item => item.type === 'business');
  
  // Get the list of items to display based on the active tab
  const getDisplayItems = () => {
    switch (activeTab) {
      case "items": return sellItems;
      case "posts": return posts;
      case "businesses": return businesses;
      default: return favorites;
    }
  };
  
  const displayItems = getDisplayItems();
  
  // Loading state for favorites
  if (isLoading) {
    return (
      <div className="min-h-screen pb-20 bg-background">
        <Header title="Favoritos" centerTitle={true} />
        
        <div className="max-w-lg mx-auto px-4 pt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all" className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                <span>Todos</span>
              </TabsTrigger>
              <TabsTrigger value="items" className="flex items-center gap-1">
                <Tag className="h-4 w-4" />
                <span>Itens</span>
              </TabsTrigger>
              <TabsTrigger value="posts" className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                <span>Posts</span>
              </TabsTrigger>
              <TabsTrigger value="businesses" className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                <span>Comércios</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-lg" />
            ))}
          </div>
        </div>
        
        <BottomNavigation />
      </div>
    );
  }
  
  // If user is not logged in
  if (!user) {
    return (
      <div className="min-h-screen pb-20 bg-background">
        <Header title="Favoritos" centerTitle={true} />
        
        <div className="max-w-lg mx-auto px-4 pt-6">
          <div className="text-center py-16">
            <Heart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Acesso não autorizado</h3>
            <p className="text-muted-foreground">Você precisa estar logado para ver seus favoritos.</p>
          </div>
        </div>
        
        <BottomNavigation />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen pb-20 bg-background">
      <Header title="Favoritos" centerTitle={true} />
      
      <div className="max-w-lg mx-auto px-4 pt-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              <span>Todos ({favorites.length})</span>
            </TabsTrigger>
            <TabsTrigger value="items" className="flex items-center gap-1">
              <Tag className="h-4 w-4" />
              <span>Itens ({sellItems.length})</span>
            </TabsTrigger>
            <TabsTrigger value="posts" className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              <span>Posts ({posts.length})</span>
            </TabsTrigger>
            <TabsTrigger value="businesses" className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              <span>Comércios ({businesses.length})</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        
        {displayItems.length === 0 ? (
          <Suspense fallback={<div>Carregando...</div>}>
            <EmptyState activeTab={activeTab} />
          </Suspense>
        ) : (
          <div className="space-y-4">
            {displayItems.map((item) => (
              <Suspense key={item.id} fallback={<div className="h-40 bg-muted animate-pulse rounded-lg"></div>}>
                <FavoriteCard item={item} onRemove={removeFavorite} />
              </Suspense>
            ))}
          </div>
        )}
      </div>
      
      <BottomNavigation />
    </div>
  );
};

export default Favorites;
