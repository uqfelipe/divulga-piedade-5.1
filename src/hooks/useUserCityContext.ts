import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { parseCityFromDb } from '@/utils/cityHelpers';

export interface UserCityContext {
  userCities: string[];
  userId: string | null;
  isAdminOrMod: boolean;
}

export const useUserCityContext = () => {
  const { user } = useAuth();

  const { data: cityCtx } = useQuery<UserCityContext>({
    queryKey: ['user-city-context', user?.id],
    queryFn: async () => {
      if (!user) return { userCities: [], userId: null, isAdminOrMod: false };

      const [sensitiveRes, roleRes] = await Promise.all([
        supabase.rpc('get_my_sensitive_profile_data'),
        supabase.from('user_roles').select('role').eq('user_id', user.id),
      ]);

      const userCities = sensitiveRes.data
        ? parseCityFromDb((sensitiveRes.data as Record<string, unknown>).city)
        : [];
      const isAdminOrMod = roleRes.data?.some(r => r.role === 'admin' || r.role === 'moderator') || false;

      return { userCities, userId: user.id, isAdminOrMod };
    },
    staleTime: 5 * 60 * 1000,
  });

  return cityCtx || { userCities: [], userId: user?.id || null, isAdminOrMod: false };
};
