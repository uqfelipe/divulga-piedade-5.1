import React, { createContext, useContext, useState, ReactNode } from 'react';

type NavigationDirection = 'left' | 'right' | 'none';

interface NavigationContextType {
  direction: NavigationDirection;
  setDirection: (direction: NavigationDirection) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider = ({ children }: { children: ReactNode }) => {
  const [direction, setDirection] = useState<NavigationDirection>('none');

  return (
    <NavigationContext.Provider value={{ direction, setDirection }}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = () => {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
