import React from 'react';
import { useInView } from 'react-intersection-observer';
import SectionHeader from '../SectionHeader';
import SellItemCard from '../sellItems/SellItemCard';
import { useSellItemsInfiniteScroll } from '@/hooks/useSellItemsInfiniteScroll';
import { Skeleton } from "@/components/ui/skeleton";

const SellItemsSection: React.FC = () => {
  const { items, isLoading, isLoadingMore, hasMore, loadMore } = useSellItemsInfiniteScroll();
  
  const { ref } = useInView({
    threshold: 0,
    onChange: (inView) => {
      if (inView && hasMore && !isLoadingMore) {
        loadMore();
      }
    },
  });
  
  // Show loading skeletons while items are being fetched
  if (isLoading) {
    return (
      <section className="mb-8">
        <SectionHeader title="Itens à Venda" delay="0.8s" viewAllUrl="/sell-items" />
        <div className="space-y-4">
          {[1, 2].map((i) => (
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
      </section>
    );
  }
  
  // Show empty state if no items
  if (items.length === 0) {
    return (
      <section className="mb-8">
        <SectionHeader title="Itens à Venda" delay="0.8s" viewAllUrl="/sell-items" />
        <div className="p-4 text-center text-muted-foreground">
          Nenhum item disponível no momento.
        </div>
      </section>
    );
  }
  
  return (
    <section className="mb-8">
      <SectionHeader title="Itens à Venda" delay="0.8s" viewAllUrl="/sell-items" />
      <div className="space-y-4">
        {items.map((item) => (
          <SellItemCard key={item.id} item={item} />
        ))}
      </div>
      
      {hasMore && (
        <div ref={ref} className="py-4">
          {isLoadingMore && (
            <div className="space-y-4">
              {[1, 2].map((i) => (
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
          )}
        </div>
      )}
    </section>
  );
};

export default SellItemsSection;
