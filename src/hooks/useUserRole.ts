import { useAuth } from '@/contexts/AuthContext';
import { useUserRoleById } from './useUserRoleById';

/**
 * Hook para obter os roles do usuário atualmente autenticado.
 * Usa useUserRoleById internamente para evitar duplicação de lógica.
 */
export const useUserRole = () => {
  const { user } = useAuth();
  return useUserRoleById(user?.id);
};
