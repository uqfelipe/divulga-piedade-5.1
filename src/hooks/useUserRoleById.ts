import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

type AppRole = 'admin' | 'moderator' | 'user';

export const useUserRoleById = (userId: string | undefined) => {
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserRoles = async () => {
      if (!userId) {
        setRoles([]);
        setIsLoading(false);
        return;
      }

      try {
        // Consulta a tabela user_roles (fonte segura de roles)
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', userId);

        if (error) {
          logger.error('Error fetching user roles:', error);
          setRoles(['user']);
        } else if (data && data.length > 0) {
          const userRoles = data.map(r => r.role as AppRole);
          setRoles(userRoles);
        } else {
          setRoles(['user']);
        }
      } catch (error) {
        logger.error('Error fetching user roles:', error);
        setRoles(['user']);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserRoles();
  }, [userId]);

  const isAdmin = roles.includes('admin');
  const isModerator = roles.includes('moderator') || isAdmin;

  return {
    roles,
    isAdmin,
    isModerator,
    isLoading
  };
};
