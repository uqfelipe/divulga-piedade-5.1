import React, { useState, useMemo } from 'react';
import ProductCard from '@/components/businesses/ProductCard';
import { Product } from '@/contexts/CartContext';
import { Input } from '@/components/ui/input';
import { Search, X, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ProductsSectionProps {
  products: Product[];
}

type SortOption = 'default' | 'price-asc' | 'price-desc';

const ProductsSection: React.FC<ProductsSectionProps> = ({ products }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const safeProducts = products || [];
  
  const filteredAndSortedProducts = useMemo(() => {
    let result = safeProducts;
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query)
      );
    }
    
    // Sort by price
    if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price);
    }
    
    return result;
  }, [safeProducts, searchQuery, sortBy]);

  const handleClearSearch = () => {
    setSearchQuery('');
  };
  
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold mb-3">Produtos</h2>
      
      {/* Search and Sort */}
      {safeProducts.length > 0 && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar produto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-9"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={handleClearSearch}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
            <SelectTrigger className="w-[140px]">
              <ArrowUpDown className="h-4 w-4 mr-1" />
              <SelectValue placeholder="Ordenar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Padrão</SelectItem>
              <SelectItem value="price-asc">Menor preço</SelectItem>
              <SelectItem value="price-desc">Maior preço</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {safeProducts.length > 0 ? (
        <>
          {filteredAndSortedProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {filteredAndSortedProducts.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Nenhum produto encontrado para "{searchQuery}"</p>
              <Button 
                variant="link" 
                onClick={handleClearSearch}
                className="mt-2"
              >
                Limpar busca
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          Nenhum produto disponível
        </div>
      )}
    </div>
  );
};

export default ProductsSection;
