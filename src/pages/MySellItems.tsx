
import React, { useState, useEffect } from 'react';
import { logger } from '@/utils/logger';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import SearchBar from '../components/SearchBar';
import PendingPaymentCard from '../components/sellItems/PendingPaymentCard';
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SellItem } from '@/hooks/useSellItems';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import SellItemCard from '../components/sellItems/SellItemCard';

const MySellItems: React.FC = () => {
  const [loaded, setLoaded] = useState(false);
  const [myItems, setMyItems] = useState<SellItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<SellItem[]>([]);
  const [pendingPayments, setPendingPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch user's own items (including sold)
  const fetchMyItems = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('sell_items')
        .select('*')
        .or(`seller_id.eq.${user.id},user_id.eq.${user.id}`)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch profiles
      const sellerIds = [...new Set((data || []).map(item => item.user_id).filter(Boolean))];
      let profilesMap = new Map();
      if (sellerIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles_public')
          .select('id, username, name, avatar_url, is_verified')
          .in('id', sellerIds);
        if (profilesData) {
          profilesData.forEach(profile => profilesMap.set(profile.id, profile));
        }
      }

      const processedData = (data || []).map(item => {
        const profile = item.user_id ? profilesMap.get(item.user_id) : null;
        return {
          ...item,
          image: item.images && item.images.length > 0 ? item.images[0] : null,
          seller: item.seller_name,
          seller_avatar: profile?.avatar_url || item.seller_avatar,
          seller_username: profile?.username || null,
          seller_is_verified: profile?.is_verified || false,
          whatsapp: item.whatsapp || null,
          date: new Date(item.date).toLocaleDateString('pt-BR'),
          item_type: (item.item_type as 'sell' | 'trade' | 'donate') || 'sell'
        };
      }) as SellItem[];

      setMyItems(processedData);
      setFilteredItems(processedData);
    } catch (err) {
      logger.error('Error fetching my items:', err);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  };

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

      const filtered = (data || []).filter(
        (p: any) => (p.sell_item_data as any)?.type !== 'verified_badge'
      );
      
      const seen = new Map<string, any>();
      for (const p of (data || [])) {
        const itemTitle = (p.sell_item_data as any)?.title || p.id;
        if (!seen.has(itemTitle)) {
          seen.set(itemTitle, p);
        }
      }
      setPendingPayments(Array.from(seen.values()));
    } catch (err) {
      logger.error('Error fetching pending payments:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMyItems();
      fetchPendingPayments();
    }
  }, [user]);

  const handleSearch = (term: string) => {
    if (!term.trim()) {
      setFilteredItems(myItems);
    } else {
      const t = term.toLowerCase();
      setFilteredItems(myItems.filter(item =>
        item.title.toLowerCase().includes(t) ||
        item.description?.toLowerCase().includes(t)
      ));
    }
  };

  const getSoldLabel = (itemType: string) => {
    if (itemType === 'trade') return 'trocado';
    if (itemType === 'donate') return 'doado';
    return 'vendido';
  };

  const handleMarkAsSold = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from('sell_items')
        .update({ is_sold: true })
        .eq('id', itemId);

      if (error) throw error;

      const item = myItems.find(i => i.id === itemId);
      const label = getSoldLabel(item?.item_type || 'sell');

      setMyItems(prev => prev.map(item => item.id === itemId ? { ...item, is_sold: true } : item));
      setFilteredItems(prev => prev.map(item => item.id === itemId ? { ...item, is_sold: true } : item));

      toast({ title: 'Sucesso', description: `Anúncio marcado como ${label}!` });
      return true;
    } catch (err) {
      logger.error('Error marking as sold:', err);
      toast({ title: 'Erro', description: 'Não foi possível atualizar o anúncio', variant: 'destructive' });
      return false;
    }
  };

  const handleMarkAsAvailable = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from('sell_items')
        .update({ is_sold: false })
        .eq('id', itemId);

      if (error) throw error;

      setMyItems(prev => prev.map(item => item.id === itemId ? { ...item, is_sold: false } : item));
      setFilteredItems(prev => prev.map(item => item.id === itemId ? { ...item, is_sold: false } : item));

      toast({ title: 'Sucesso', description: 'Anúncio disponível novamente!' });
      return true;
    } catch (err) {
      logger.error('Error marking as available:', err);
      toast({ title: 'Erro', description: 'Não foi possível reativar o anúncio', variant: 'destructive' });
      return false;
    }
  };

  const goToCreateSellItem = () => navigate('/create-sell-item');
  const goBack = () => navigate('/sell-items');

  return (
    <div className={`min-h-screen pb-20 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
      <Header title="Meus Anúncios" />
      
      <div className="max-w-lg mx-auto px-4 pt-2">
        <div className="flex items-center mb-4">
          <Button variant="ghost" size="icon" onClick={goBack} className="mr-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Meus Anúncios</h1>
        </div>

        <SearchBar placeholder="Buscar meus anúncios..." onSearch={handleSearch} />
        
        <div className="mt-4 mb-6">
          <Button className="w-full" onClick={goToCreateSellItem}>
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
              <PendingPaymentCard key={payment.id} payment={payment} onDeleted={fetchPendingPayments} />
            ))}
          </div>
        )}

        {/* Items list */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="rounded-lg border p-4 animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map(item => (
              <SellItemCard
                key={item.id}
                item={item}
                onMarkAsSold={handleMarkAsSold}
                onMarkAsAvailable={handleMarkAsAvailable}
                isSoldView={item.is_sold}
              />
            ))}
          </div>
        )}
        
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
