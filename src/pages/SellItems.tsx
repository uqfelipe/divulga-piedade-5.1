import React, { useState, useEffect, useRef } from 'react';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import SellItemSearchBar from '../components/sellItems/SellItemSearchBar';
import CreateSellItemCard from '../components/sellItems/CreateSellItemCard';
import SellItemFilterBar from '../components/sellItems/SellItemFilterBar';
import SellItemFeed from '../components/sellItems/SellItemFeed';
import { useSellItems } from '@/hooks/useSellItems';
import { useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useConsolidatedRealtime } from '@/hooks/realtime';
import { useSEO } from '@/hooks/useSEO';

const SellItems: React.FC = () => {
  const [loaded, setLoaded] = useState(false);
  const [filteredItems, setFilteredItems] = useState([]);
  const location = useLocation();
  const { toast } = useToast();
  const highlightedItemRef = useRef<HTMLDivElement>(null);

  // SEO dinâmico
  useSEO({
    title: 'Itens à Venda',
    description: 'Encontre produtos à venda em Piedade de Caratinga-MG. Compre e venda de forma fácil e segura.',
    keywords: 'comprar, vender, produtos usados, classificados piedade de caratinga, caratinga, minas gerais, marketplace',
    url: '/sell-items',
  });
  
  // Adicionar realtime para sell items
  useConsolidatedRealtime();
  
  const { 
    items, 
    loading, 
    error, 
    filterItems, 
    filterByLatest, 
    filterByOldest, 
    filterByPriceLow, 
    filterByPriceHigh,
    deleteItem,
    hideItem,
    markAsSold
  } = useSellItems();
  
  // Set the items once they've loaded
  useEffect(() => {
    if (!loading) {
      setFilteredItems(items);
      setLoaded(true);
    }
  }, [items, loading]);

  // Check for highlighted item in URL
  useEffect(() => {
    if (!loading && loaded) {
      const params = new URLSearchParams(location.search);
      const highlightItemId = params.get('highlightItem');
      
      if (highlightItemId) {
        const item = items.find(item => item.id === highlightItemId);
        
        if (item) {
          // Find the item element and scroll to it
          setTimeout(() => {
            const itemElement = document.getElementById(`sell-item-${highlightItemId}`);
            
            if (itemElement) {
              itemElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
              
              // Add a highlight effect
              itemElement.classList.add('ring-2', 'ring-primary', 'ring-offset-2');
              
              // Show toast to indicate the item was found
              toast({
                title: "Item encontrado",
                description: `Mostrando "${item.title}"`,
                duration: 3000,
              });
              
              // Remove highlight after a few seconds
              setTimeout(() => {
                itemElement.classList.remove('ring-2', 'ring-primary', 'ring-offset-2');
              }, 5000);
            }
          }, 500);
        }
      }
    }
  }, [loaded, loading, items, location.search, toast]);

  // Search functionality
  const handleSearch = (term: string) => {
    setFilteredItems(filterItems(term));
  };

  return (
    <div className="min-h-screen pb-20">
      <Header title="Itens à Venda" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        {/* Barra de pesquisa */}
        <SellItemSearchBar onSearch={handleSearch} />
        
        {/* Criar anúncio de venda */}
        <CreateSellItemCard />

        {/* Filtros */}
        <SellItemFilterBar 
          onFilterLatest={filterByLatest}
          onFilterOldest={filterByOldest}
          onFilterByPriceLow={filterByPriceLow}
          onFilterByPriceHigh={filterByPriceHigh}
        />

        {/* Feed de itens à venda */}
        <SellItemFeed 
          items={filteredItems} 
          loading={loading} 
          onDeleteItem={deleteItem}
          onHideItem={hideItem}
          onMarkAsSold={markAsSold}
          highlightedItemId={new URLSearchParams(location.search).get('highlightItem')}
        />
      </div>

      <ScrollToTop />
      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default SellItems;
