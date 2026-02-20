
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

export interface WorkingHoursEntry {
  open: string;
  close: string;
}

export interface WorkingHours {
  [day: string]: WorkingHoursEntry | null;
}

// Função para converter horários do formato Supabase para o formato esperado
const parseWorkingHours = (supabaseHours: any): WorkingHours | null => {
  if (!supabaseHours || typeof supabaseHours !== 'object') {
    return null;
  }

  const dayMapping: { [key: string]: string } = {
    seg: 'monday',
    ter: 'tuesday',
    qua: 'wednesday',
    qui: 'thursday',
    sex: 'friday',
    sab: 'saturday',
    dom: 'sunday'
  };

  const converted: WorkingHours = {};

  Object.entries(supabaseHours).forEach(([key, value]) => {
    const englishDay = dayMapping[key];
    if (englishDay && typeof value === 'string') {
      const [open, close] = value.split('-');
      if (open && close) {
        converted[englishDay] = { open: open.trim(), close: close.trim() };
      } else {
        converted[englishDay] = null;
      }
    }
  });

  return Object.keys(converted).length > 0 ? converted : null;
};

// Interface pública - exclui dados sensíveis (CPF, CNH, endereço completo, placa)
export interface DriverRatings {
  average: number;
  count: number;
  reviews: Array<{
    id: string;
    user_id: string;
    user_name: string;
    user_avatar: string | null;
    rating: number;
    comment: string | null;
    created_at: string;
  }>;
}

export interface DriverData {
  id: number;
  name: string;
  vehicle_type: string;
  vehicle_brand?: string | null;
  vehicle_model?: string | null;
  vehicle_year?: number | null;
  vehicle_color?: string | null;
  vehicle_plate?: string | null;
  rating: number;
  avatar_url?: string | null;
  vehicle_photo?: string | null;
  cover_image?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  bio?: string | null;
  total_deliveries?: number | null;
  available?: boolean | null;
  working_hours?: WorkingHours | null;
  neighborhood?: string | null;
  city?: string | null;
  user_id?: string | null;
  created_at?: string | null;
  ratings?: DriverRatings | null;
}

interface UseDriverDataReturn {
  driver: DriverData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export const useDriverData = (driverId: string | undefined): UseDriverDataReturn => {
  const [driver, setDriver] = useState<DriverData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey(k => k + 1);
  
  useEffect(() => {
    async function fetchDriver() {
      try {
        setLoading(true);
        
        if (!driverId || driverId === 'NaN' || driverId === 'undefined') {
          throw new Error('ID do motorista inválido');
        }
        
        // Converter o ID para número
        const driverIdNumber = parseInt(driverId, 10);
        if (isNaN(driverIdNumber)) {
          throw new Error('ID do motorista deve ser um número');
        }
        
        // Usar view pública que exclui dados sensíveis
        const { data, error } = await supabase
          .from('drivers_public')
          .select('*')
          .eq('id', driverIdNumber)
          .maybeSingle();
        
        if (error) {
          throw error;
        }
        
        if (data) {
          const driverData: DriverData = {
            id: data.id!,
            name: data.name || '',
            vehicle_type: data.vehicle_type || '',
            vehicle_brand: data.vehicle_brand,
            vehicle_model: data.vehicle_model,
            vehicle_year: data.vehicle_year,
            vehicle_color: data.vehicle_color,
            vehicle_plate: (data as any).vehicle_plate,
            rating: data.rating || 5,
            avatar_url: data.avatar_url,
            vehicle_photo: data.vehicle_photo,
            cover_image: (data as any).cover_image,
            phone: data.phone,
            whatsapp: data.whatsapp,
            bio: data.bio,
            total_deliveries: data.total_deliveries,
            available: data.available,
            working_hours: parseWorkingHours(data.working_hours),
            neighborhood: data.neighborhood,
            city: data.city,
            user_id: data.user_id,
            created_at: data.created_at,
            ratings: (data as any).ratings as DriverRatings | null,
          };
          
          setDriver(driverData);
        } else {
          setError('Motorista não encontrado');
        }
      } catch (err) {
        logger.error('Error fetching driver:', err);
        setError('Falha ao carregar dados do motorista');
      } finally {
        setLoading(false);
      }
    }
    
    fetchDriver();
  }, [driverId, refreshKey]);
  
  return { driver, loading, error, refresh };
};
