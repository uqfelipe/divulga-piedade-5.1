import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/utils/logger';

interface AppSettings {
  maintenance_mode: boolean;
  maintenance_title: string | null;
  maintenance_message: string | null;
  maintenance_end_time: string | null;
  allow_admin_access: boolean;
}

interface MaintenanceContextType {
  isUnderMaintenance: boolean;
  maintenanceTitle: string | null;
  maintenanceMessage: string | null;
  maintenanceEndTime: string | null;
  isLoading: boolean;
  canBypass: boolean;
}

const CACHE_KEY = 'app_settings_cache';
const CACHE_DURATION = 5 * 60 * 1000;

const getCachedSettings = (): AppSettings | null => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_DURATION) {
        return data as AppSettings;
      }
    }
  } catch {
    // Ignore cache errors
  }
  return null;
};

const setCachedSettings = (settings: AppSettings) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      data: settings,
      timestamp: Date.now()
    }));
  } catch {
    // Ignore cache errors
  }
};

const MaintenanceContext = createContext<MaintenanceContextType>({
  isUnderMaintenance: false,
  maintenanceTitle: null,
  maintenanceMessage: null,
  maintenanceEndTime: null,
  isLoading: false,
  canBypass: false,
});

export const useMaintenance = () => useContext(MaintenanceContext);

interface MaintenanceProviderProps {
  children: ReactNode;
}

export const MaintenanceProvider = ({ children }: MaintenanceProviderProps) => {
  const { user } = useAuth();
  
  const cachedSettings = getCachedSettings();
  const [settings, setSettings] = useState<AppSettings | null>(cachedSettings);
  const [isLoading, setIsLoading] = useState(!cachedSettings);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!user || !settings?.maintenance_mode) {
      setIsAdmin(false);
      return;
    }

    const checkAdminStatus = async () => {
      try {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle();

        setIsAdmin(!!data && !error);
      } catch {
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, [user, settings?.maintenance_mode]);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from('app_settings')
          .select('*')
          .eq('id', 1)
          .single();

        if (error) {
          logger.error('Error fetching app settings:', error);
        } else {
          const newSettings = data as AppSettings;
          setSettings(newSettings);
          setCachedSettings(newSettings);
        }
      } catch (error) {
        logger.error('Error fetching app settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();

    // Listen for realtime updates via custom event dispatched by useConsolidatedRealtime
    const handleSettingsUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        const newSettings = detail as AppSettings;
        setSettings(newSettings);
        setCachedSettings(newSettings);
      }
    };

    window.addEventListener('app-settings-updated', handleSettingsUpdate);

    return () => {
      window.removeEventListener('app-settings-updated', handleSettingsUpdate);
    };
  }, []);

  const isUnderMaintenance = settings?.maintenance_mode ?? false;
  const canBypass = isAdmin && (settings?.allow_admin_access ?? true);

  return (
    <MaintenanceContext.Provider
      value={{
        isUnderMaintenance,
        maintenanceTitle: settings?.maintenance_title ?? null,
        maintenanceMessage: settings?.maintenance_message ?? null,
        maintenanceEndTime: settings?.maintenance_end_time ?? null,
        isLoading,
        canBypass,
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  );
};
