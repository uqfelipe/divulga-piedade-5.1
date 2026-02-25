import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const AVAILABLE_CITIES = [
  'Piedade de Caratinga',
  'Caratinga',
  'Pederneiras'
] as const;

export type AvailableCity = typeof AVAILABLE_CITIES[number];

interface CityContextType {
  selectedCity: AvailableCity | null;
  setSelectedCity: (city: AvailableCity) => void;
  cities: readonly AvailableCity[];
  needsCitySelection: boolean;
}

const CityContext = createContext<CityContextType | undefined>(undefined);

const STORAGE_KEY = 'selected_city';

function isValidCity(value: string | null): value is AvailableCity {
  return value !== null && (AVAILABLE_CITIES as readonly string[]).includes(value);
}

export const CityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [selectedCity, setSelectedCityState] = useState<AvailableCity | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isValidCity(stored) ? stored : null;
  });

  // Sync from profile on login
  useEffect(() => {
    if (!user?.id) return;
    
    const syncFromProfile = async () => {
      const { data } = await supabase.rpc('get_my_sensitive_profile_data');
      if (data && typeof data === 'object' && 'city' in data) {
        const profileCity = (data as any).city as string | null;
        if (isValidCity(profileCity) && profileCity !== selectedCity) {
          setSelectedCityState(profileCity);
          localStorage.setItem(STORAGE_KEY, profileCity);
        }
      }
    };
    
    // Only sync if no city is selected locally
    if (!selectedCity) {
      syncFromProfile();
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const setSelectedCity = useCallback((city: AvailableCity) => {
    setSelectedCityState(city);
    localStorage.setItem(STORAGE_KEY, city);

    // Sync to profile if logged in
    if (user?.id) {
      supabase
        .from('profiles')
        .update({ city })
        .eq('id', user.id)
        .then();
    }
  }, [user?.id]);

  return (
    <CityContext.Provider value={{
      selectedCity,
      setSelectedCity,
      cities: AVAILABLE_CITIES,
      needsCitySelection: selectedCity === null,
    }}>
      {children}
    </CityContext.Provider>
  );
};

export const useCity = () => {
  const context = useContext(CityContext);
  if (!context) throw new Error('useCity must be used within a CityProvider');
  return context;
};
