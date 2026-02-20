import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Tipo público — apenas campos disponíveis na view profiles_public (sem PII)
export interface PublicProfile {
  id: string;
  name: string | null;
  username: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  city: string | null;
  neighborhood: string | null;
  funcao_user: string | null;
  created_at: string | null;
  is_hidden: boolean | null;
  is_verified: boolean | null;
}

interface UseProfilesOptions {
  includeHidden?: boolean;
}

const useProfiles = (options: UseProfilesOptions = {}) => {
  const { includeHidden = false } = options;

  const { data: profiles = [], isLoading: loading, error } = useQuery({
    queryKey: ['profiles-public', { includeHidden }],
    queryFn: async () => {
      let query = supabase
        .from('profiles_public')
        .select('*');
      
      // Filtrar usuários ocultos (is_hidden = true)
      if (!includeHidden) {
        query = query.eq('is_hidden', false);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      
      if (error) {
        throw error;
      }
      
      return (data as unknown as PublicProfile[]) || [];
    },
  });

  return { profiles, loading, error: error instanceof Error ? error : null };
};

export default useProfiles;
