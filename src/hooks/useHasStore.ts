import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useHasStore = () => {
  const { user } = useAuth();

  const { data: hasBusiness = false, isLoading } = useQuery({
    queryKey: ['has-store', user?.id],
    queryFn: async () => {
      if (!user?.id) return false;

      const email = user.email || '';

      const { count, error } = await supabase
        .from('business_profiles')
        .select('business_id', { count: 'exact', head: true })
        .or(`user_id.eq.${user.id},acesso_email.ilike.${email}`);

      if (error) return false;
      return (count ?? 0) > 0;
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
  });

  return { hasBusiness, isLoading };
};
