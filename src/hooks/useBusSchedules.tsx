import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface BusSchedule {
  id: string;
  linha: string;
  destino: string | null;
  ponto_saida: string | null;
  horarios: {
    seg_sex?: string[];
    sabado?: string[];
    domingo?: string[];
    feriado?: string[];
  } | null;
  observacao: string | null;
  active: boolean;
  ordem: number;
  created_at: string;
}

export const useBusSchedules = () => {
  return useQuery({
    queryKey: ['bus-schedules'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bus_schedules')
        .select('*')
        .eq('active', true)
        .order('ordem', { ascending: true });

      if (error) throw error;
      return data as BusSchedule[];
    },
  });
};