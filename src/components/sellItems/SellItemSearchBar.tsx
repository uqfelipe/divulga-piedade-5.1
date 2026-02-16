
import React, { useState } from 'react';
import { Search, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { usePendingPaymentsCount } from '@/hooks/usePendingPaymentsCount';

interface SellItemSearchBarProps {
  onSearch?: (term: string) => void;
}

const SellItemSearchBar: React.FC<SellItemSearchBarProps> = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const pendingCount = usePendingPaymentsCount();

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    
    if (onSearch) {
      onSearch(term);
    }
  };

  const goToMyItems = () => {
    navigate('/my-sell-items');
  };

  return (
    <div className="mt-4 flex gap-2">
      <div className="relative flex-grow">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input 
          className="pl-10 rounded-full bg-background/95 border-input/50 text-foreground placeholder:text-muted-foreground/70 focus-visible:ring-primary shadow-sm"
          placeholder="Buscar itens à venda..."
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>
      <div className="relative">
        <Button 
          variant="outline" 
          size="icon" 
          className="rounded-full h-10 w-10"
          onClick={goToMyItems}
          title="Meus Anúncios"
        >
          <User className="h-4 w-4" />
        </Button>
        {pendingCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {pendingCount}
          </span>
        )}
      </div>
    </div>
  );
};

export default SellItemSearchBar;
