import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/hooks/profile/useProfileData';

interface UseProfilesOptions {
  includeHidden?: boolean;
}

const useProfiles = (options: UseProfilesOptions = {}) => {
  const { includeHidden = false } = options;

  const { data: profiles = [], isLoading: loading, error } = useQuery({
    queryKey: ['profiles', { includeHidden }],
    queryFn: async () => {
      let query = supabase
        .from('profiles')
        .select('*');
      
      // Filtrar usuários ocultos (is_hidden = true)
      if (!includeHidden) {
        query = query.eq('is_hidden', false);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) {
        throw error;
      }
      
      return (data as unknown as Profile[]) || [];
    },
  });

  return { profiles, loading, error: error instanceof Error ? error : null };
};

export default useProfiles;
