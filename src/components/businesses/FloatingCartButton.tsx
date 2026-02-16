import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { Badge } from '@/components/ui/badge';

const FloatingCartButton: React.FC = () => {
  const { getItemsCount, getTotal } = useCart();
  const itemsCount = getItemsCount();
  const totalPrice = getTotal();

  if (itemsCount === 0) return null;

  const handleClick = () => {
    document.dispatchEvent(new CustomEvent('open-cart'));
  };

  return (
    <Button
      onClick={handleClick}
      size="lg"
      className="fixed bottom-20 right-4 z-50 h-14 px-4 rounded-full shadow-lg animate-scale-in hover:scale-110 transition-transform duration-200"
    >
      <div className="relative mr-2">
        <ShoppingCart className="h-5 w-5 animate-pulse" />
        <Badge 
          variant="destructive" 
          className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs font-bold rounded-full"
        >
          {itemsCount}
        </Badge>
      </div>
      <div className="flex flex-col items-start">
        <span className="text-xs font-normal opacity-90">Ver Carrinho</span>
        <span className="text-sm font-bold">
          R$ {totalPrice.toFixed(2)}
        </span>
      </div>
    </Button>
  );
};

export default FloatingCartButton;
