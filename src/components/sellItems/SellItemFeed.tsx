
import React from 'react';
import SellItemCard from './SellItemCard';
import { SellItem } from '@/hooks/useSellItems';
import { Skeleton } from "@/components/ui/skeleton";

interface SellItemFeedProps {
  items: SellItem[];
  loading?: boolean;
  onDeleteItem?: (itemId: string) => Promise<boolean>;
  onHideItem?: (itemId: string, hide: boolean) => Promise<boolean>;
  onMarkAsSold?: (itemId: string) => Promise<boolean>;
  highlightedItemId?: string | null;
}

const SellItemFeed: React.FC<SellItemFeedProps> = ({ 
  items, 
  loading = false, 
  onDeleteItem,
  onHideItem,
  onMarkAsSold,
  highlightedItemId
}) => {
  // Se estiver carregando, mostrar esqueletos
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="mt-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full mt-2" />
              <Skeleton className="h-40 w-full mt-4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div 
          key={item.id} 
          id={`sell-item-${item.id}`}
          className={`transition-all duration-300 rounded-lg ${highlightedItemId === item.id ? 'ring-2 ring-primary ring-offset-2' : ''}`}
        >
          <SellItemCard item={item} onDeleteItem={onDeleteItem} onHideItem={onHideItem} onMarkAsSold={onMarkAsSold} />
        </div>
      ))}
      
      {items.length === 0 && (
        <div className="text-center py-12 px-4 bg-slate-50 rounded-lg border border-slate-200 mt-6">
          <div className="mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto h-10 w-10 text-slate-400"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><circle cx="9" cy="9" r="1"/></svg>
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-1">Nenhum item à venda no momento</h3>
          <p className="text-slate-500">
            Seja o primeiro a anunciar um item clicando em "Anunciar Item" acima.
          </p>
        </div>
      )}
    </div>
  );
};

export default SellItemFeed;
