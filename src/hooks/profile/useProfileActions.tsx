
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAvatarActions } from "@/hooks/profile/useAvatarActions";
import { useProfileEditActions } from "@/hooks/profile/useProfileEditActions";
import { usePasswordActions } from "@/hooks/profile/usePasswordActions";
import { useAccountActions } from "@/hooks/profile/useAccountActions";
import { useThemeActions } from "@/hooks/profile/useThemeActions";
import { useCoverActions } from "@/hooks/profile/useCoverActions";

/**
 * Hook principal que combina todas as ações relacionadas ao perfil do usuário.
 * Este hook foi refatorado para utilizar hooks menores e mais específicos,
 * cada um responsável por um conjunto de funcionalidades.
 */
export const useProfileActions = () => {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  
  // Obtém funcionalidades de hooks especializados
  const avatarActions = useAvatarActions();           // Ações relacionadas ao avatar
  const profileEditActions = useProfileEditActions(); // Ações de edição do perfil
  const passwordActions = usePasswordActions();       // Ações de alteração de senha
  const accountActions = useAccountActions();         // Ações da conta (suporte, exclusão)
  const themeActions = useThemeActions();             // Ações relacionadas ao tema
  const coverActions = useCoverActions();             // Ações de cover image

  // Combina e retorna todas as ações e estados
  return {
    user,
    email,
    setEmail,
    
    // Inclui todas as propriedades de avatarActions
    ...avatarActions,
    
    // Inclui todas as propriedades de profileEditActions
    ...profileEditActions,
    
    // Inclui todas as propriedades de passwordActions
    ...passwordActions,
    
    // Inclui todas as propriedades de accountActions
    ...accountActions,
    
    // Inclui todas as propriedades de themeActions
    ...themeActions,
    
    // Inclui todas as propriedades de coverActions
    ...coverActions,
  };
};
