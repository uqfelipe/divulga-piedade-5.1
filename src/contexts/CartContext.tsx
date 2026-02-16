import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo } from 'react';

// Product type definition
export interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  image_url?: string;
  images?: string[];
  description?: string;
  category?: string;
  in_stock?: boolean;
  on_promotion?: boolean;
  original_price?: number;
  businessId: number;
}

// Analytics callback type
type AnalyticsCallback = (productId: string, productName: string) => void;

// Cart item type with quantity
export interface CartItem extends Product {
  quantity: number;
}

// Cart context type definition
interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemsCount: () => number;
  setAnalyticsCallback: (callback: AnalyticsCallback | null) => void;
}

// Create the context with default values
const CartContext = createContext<CartContextType>({
  items: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  getTotal: () => 0,
  getItemsCount: () => 0,
  setAnalyticsCallback: () => {},
});

// Cart provider component
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [analyticsCallback, setAnalyticsCallbackState] = useState<AnalyticsCallback | null>(null);

  const setAnalyticsCallback = useCallback((callback: AnalyticsCallback | null) => {
    setAnalyticsCallbackState(() => callback);
  }, []);

  // Add product to cart
  const addToCart = useCallback((product: Product) => {
    if (analyticsCallback) {
      analyticsCallback(product.id, product.name);
    }
    
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      
      if (existingItem) {
        return prevItems.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      
      return [...prevItems, { ...product, quantity: 1 }];
    });
  }, [analyticsCallback]);

  // Remove product from cart
  const removeFromCart = useCallback((productId: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== productId));
  }, []);

  // Update product quantity
  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems(prevItems => prevItems.filter(item => item.id !== productId));
      return;
    }
    
    setItems(prevItems => 
      prevItems.map(item => 
        item.id === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  // Clear the cart
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  // Calculate total price - memoizado
  const getTotal = useCallback(() => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }, [items]);

  // Get total items count - memoizado
  const getItemsCount = useCallback(() => {
    return items.reduce((count, item) => count + item.quantity, 0);
  }, [items]);

  // Memoizar o value do context para evitar re-renders desnecessários
  const value = useMemo(() => ({
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotal,
    getItemsCount,
    setAnalyticsCallback
  }), [items, addToCart, removeFromCart, updateQuantity, clearCart, getTotal, getItemsCount, setAnalyticsCallback]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use the cart context
export const useCart = () => useContext(CartContext);
