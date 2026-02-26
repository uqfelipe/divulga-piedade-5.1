import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo, useEffect } from 'react';
import { logger } from '@/utils/logger';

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

// Storage helpers
const STORAGE_KEY = 'divulga-carts';

function loadCartsFromStorage(): Record<string, CartItem[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    logger.error('[Cart] Failed to load carts from localStorage');
    return {};
  }
}

function saveCartsToStorage(carts: Record<string, CartItem[]>) {
  try {
    // Remove empty carts before saving
    const cleaned: Record<string, CartItem[]> = {};
    for (const [key, items] of Object.entries(carts)) {
      if (items.length > 0) cleaned[key] = items;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    logger.error('[Cart] Failed to save carts to localStorage');
  }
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
  setActiveBusinessId: (id: number) => void;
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
  setActiveBusinessId: () => {},
});

// Cart provider component
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [carts, setCarts] = useState<Record<string, CartItem[]>>(() => loadCartsFromStorage());
  const [activeBusinessId, setActiveBusinessId] = useState<number | null>(null);
  const [analyticsCallback, setAnalyticsCallbackState] = useState<AnalyticsCallback | null>(null);

  // Sync to localStorage whenever carts change
  useEffect(() => {
    saveCartsToStorage(carts);
  }, [carts]);

  const activeKey = activeBusinessId !== null ? String(activeBusinessId) : null;
  const items = activeKey ? (carts[activeKey] || []) : [];

  const setAnalyticsCallback = useCallback((callback: AnalyticsCallback | null) => {
    setAnalyticsCallbackState(() => callback);
  }, []);

  const addToCart = useCallback((product: Product) => {
    if (analyticsCallback) {
      analyticsCallback(product.id, product.name);
    }
    const key = String(product.businessId);
    setCarts(prev => {
      const currentItems = prev[key] || [];
      const existing = currentItems.find(item => item.id === product.id);
      const updated = existing
        ? currentItems.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...currentItems, { ...product, quantity: 1 }];
      return { ...prev, [key]: updated };
    });
  }, [analyticsCallback]);

  const removeFromCart = useCallback((productId: string) => {
    if (!activeKey) return;
    setCarts(prev => {
      const updated = (prev[activeKey] || []).filter(item => item.id !== productId);
      return { ...prev, [activeKey]: updated };
    });
  }, [activeKey]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (!activeKey) return;
    setCarts(prev => {
      const currentItems = prev[activeKey] || [];
      const updated = quantity <= 0
        ? currentItems.filter(item => item.id !== productId)
        : currentItems.map(item => item.id === productId ? { ...item, quantity } : item);
      return { ...prev, [activeKey]: updated };
    });
  }, [activeKey]);

  const clearCart = useCallback(() => {
    if (!activeKey) return;
    setCarts(prev => {
      const next = { ...prev };
      delete next[activeKey];
      return next;
    });
  }, [activeKey]);

  const getTotal = useCallback(() => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }, [items]);

  const getItemsCount = useCallback(() => {
    return items.reduce((count, item) => count + item.quantity, 0);
  }, [items]);

  const handleSetActiveBusinessId = useCallback((id: number) => {
    setActiveBusinessId(id);
  }, []);

  const value = useMemo(() => ({
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotal,
    getItemsCount,
    setAnalyticsCallback,
    setActiveBusinessId: handleSetActiveBusinessId,
  }), [items, addToCart, removeFromCart, updateQuantity, clearCart, getTotal, getItemsCount, setAnalyticsCallback, handleSetActiveBusinessId]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use the cart context
export const useCart = () => useContext(CartContext);
