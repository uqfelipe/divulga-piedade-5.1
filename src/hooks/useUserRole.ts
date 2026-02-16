import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

type AppRole = 'admin' | 'moderator' | 'user';

export const useUserRole = () => {
  const { user } = useAuth();
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserRoles = async () => {
      if (!user) {
        setRoles([]);
        setIsLoading(false);
        return;
      }

      try {
        // Consulta a tabela user_roles (fonte segura de roles)
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id);

        if (error) {
          logger.error('Error fetching user roles:', error);
          setRoles(['user']);
        } else if (data && data.length > 0) {
          // Mapeia os roles encontrados
          const userRoles = data.map(r => r.role as AppRole);
          setRoles(userRoles);
        } else {
          // Usuário sem role explícito é considerado 'user'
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
  }, [user]);

  const isAdmin = roles.includes('admin');
  const isModerator = roles.includes('moderator') || isAdmin;

  return {
    roles,
    isAdmin,
    isModerator,
    isLoading
  };
};
