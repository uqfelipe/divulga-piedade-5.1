
import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowDownAZ, ArrowUpAZ, ArrowDownNarrowWide, ArrowUpNarrowWide } from 'lucide-react';

interface SellItemFilterBarProps {
  onFilterLatest: () => void;
  onFilterOldest: () => void;
  onFilterByPriceLow: () => void;
  onFilterByPriceHigh: () => void;
}

const SellItemFilterBar: React.FC<SellItemFilterBarProps> = ({ 
  onFilterLatest, 
  onFilterOldest,
  onFilterByPriceLow,
  onFilterByPriceHigh
}) => {
  return (
    <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
      <Button 
        variant="outline" 
        size="sm" 
        onClick={onFilterLatest}
        className="flex items-center gap-1 rounded-full"
      >
        <ArrowUpAZ className="h-4 w-4" />
        Mais recentes
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={onFilterOldest}
        className="flex items-center gap-1 rounded-full"
      >
        <ArrowDownAZ className="h-4 w-4" />
        Mais antigos
      </Button>
      <Button 
        variant="outline" 
        size="sm"
        onClick={onFilterByPriceLow}
        className="flex items-center gap-1 rounded-full"
      >
        <ArrowDownNarrowWide className="h-4 w-4" />
        Menor preço
      </Button>
      <Button 
        variant="outline" 
        size="sm"
        onClick={onFilterByPriceHigh}
        className="flex items-center gap-1 rounded-full"
      >
        <ArrowUpNarrowWide className="h-4 w-4" />
        Maior preço
      </Button>
    </div>
  );
};

export default SellItemFilterBar;
