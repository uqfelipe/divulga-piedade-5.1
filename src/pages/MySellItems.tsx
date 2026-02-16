
import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import SellItemSearchBar from '../components/sellItems/SellItemSearchBar';
import SellItemFeed from '../components/sellItems/SellItemFeed';
import PendingPaymentCard from '../components/sellItems/PendingPaymentCard';
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSellItems, SellItem } from '@/hooks/useSellItems';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

const MySellItems: React.FC = () => {
  const [loaded, setLoaded] = useState(false);
  const [filteredItems, setFilteredItems] = useState<SellItem[]>([]);
  const [pendingPayments, setPendingPayments] = useState<any[]>([]);
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { 
    items, 
    loading, 
    error,
    filterItems,
    deleteItem
  } = useSellItems();

  // Fetch pending payments
  const fetchPendingPayments = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('sell_item_payments')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Deduplicate by item title, keeping only the most recent
      const seen = new Map<string, any>();
      for (const p of (data || [])) {
        const itemTitle = (p.sell_item_data as any)?.title || p.id;
        if (!seen.has(itemTitle)) {
          seen.set(itemTitle, p);
        }
      }
      setPendingPayments(Array.from(seen.values()));
    } catch (err) {
      console.error('Error fetching pending payments:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchPendingPayments();
    }
  }, [user]);
  
  useEffect(() => {
    if (!loading && user) {
      const userItems = items.filter(item => item.seller_id === user.id);
      setFilteredItems(userItems);
      setLoaded(true);
    }
  }, [items, loading, user]);

  const handleSearch = (term: string) => {
    if (!user) return;
    
    if (!term.trim()) {
      const userItems = items.filter(item => item.seller_id === user.id);
      setFilteredItems(userItems);
    } else {
      const searchResults = filterItems(term).filter(item => item.seller_id === user.id);
      setFilteredItems(searchResults);
    }
  };

  const goToCreateSellItem = () => {
    navigate('/create-sell-item');
  };

  const goBack = () => {
    navigate('/sell-items');
  };

  return (
    <div className={`min-h-screen pb-20 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
      <Header title="Meus Anúncios" />
      
      <div className="max-w-lg mx-auto px-4 pt-2">
        <div className="flex items-center mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={goBack} 
            className="mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Meus Anúncios</h1>
        </div>

        <SellItemSearchBar onSearch={handleSearch} />
        
        <div className="mt-4 mb-6">
          <Button 
            className="w-full" 
            onClick={goToCreateSellItem}
          >
            <Plus className="h-4 w-4 mr-2" />
            Criar Novo Anúncio
          </Button>
        </div>

        {/* Pending payments section */}
        {pendingPayments.length > 0 && (
          <div className="mb-6 space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Pagamentos Pendentes ({pendingPayments.length})
            </h2>
            {pendingPayments.map((payment) => (
              <PendingPaymentCard
                key={payment.id}
                payment={payment}
                onDeleted={fetchPendingPayments}
              />
            ))}
          </div>
        )}

        <SellItemFeed 
          items={filteredItems} 
          loading={loading} 
          onDeleteItem={deleteItem}
        />
        
        {!loading && filteredItems.length === 0 && pendingPayments.length === 0 && (
          <div className="text-center py-12 px-4 bg-muted/50 rounded-lg border mt-6">
            <div className="mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto h-10 w-10 text-muted-foreground"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><circle cx="9" cy="9" r="1"/></svg>
            </div>
            <h3 className="text-lg font-medium mb-1">Você ainda não tem anúncios</h3>
            <p className="text-muted-foreground">
              Clique no botão "Criar Novo Anúncio" acima para começar a vender.
            </p>
          </div>
        )}
      </div>

      <ScrollToTop />
      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default MySellItems;
