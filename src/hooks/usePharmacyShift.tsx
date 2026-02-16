import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

export interface PharmacyShift {
  id: string;
  farmacia_nome: string;
  farmacia_telefone: string | null;
  farmacia_endereco: string | null;
  farmacia_whatsapp: string | null;
  data_inicio: string;
  data_fim: string;
  active: boolean;
  created_at: string;
  banner: string | null;
  horario_fechamento: string | null;
}

export const usePharmacyShift = () => {
  return useQuery({
    queryKey: ['pharmacy-shift-current'],
    queryFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      const { data, error } = await supabase
        .from('pharmacy_shifts')
        .select('*')
        .eq('active', true)
        .lte('data_inicio', today)
        .gte('data_fim', today)
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data as PharmacyShift | null;
    },
  });
};

export const usePharmacyShiftsByDate = (date: Date) => {
  const formattedDate = format(date, 'yyyy-MM-dd');
  
  return useQuery({
    queryKey: ['pharmacy-shifts-by-date', formattedDate],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pharmacy_shifts')
        .select('*')
        .eq('active', true)
        .lte('data_inicio', formattedDate)
        .gte('data_fim', formattedDate)
        .order('farmacia_nome');

      if (error) throw error;
      return data as PharmacyShift[];
    },
  });
};

export const useNextPharmacyShift = () => {
  return useQuery({
    queryKey: ['pharmacy-shift-next'],
    queryFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      const { data, error } = await supabase
        .from('pharmacy_shifts')
        .select('*')
        .eq('active', true)
        .gt('data_inicio', today)
        .order('data_inicio', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data as PharmacyShift | null;
    },
  });
};
