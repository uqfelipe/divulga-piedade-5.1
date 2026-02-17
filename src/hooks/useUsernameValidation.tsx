import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

export const useUsernameValidation = (currentUserId?: string) => {
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Validar formato do username
  const validateFormat = (username: string): string | null => {
    if (!username) return "Nome de usuário é obrigatório";
    if (username.length < 3) return "Mínimo de 3 caracteres";
    if (username.length > 12) return "Máximo de 12 caracteres";
    if (!/^[a-z0-9._]+$/.test(username)) {
      return "Use apenas letras minúsculas, números, ponto (.) ou underscore (_)";
    }
    // Não pode começar com ponto
    if (username.startsWith('.')) {
      return "Não pode começar com ponto (.)";
    }
    // Não pode ter pontos consecutivos (..)
    if (username.includes('..')) {
      return "Não pode ter pontos consecutivos (..)";
    }
    return null;
  };

  // Verificar disponibilidade no banco
  const checkAvailability = useCallback(async (username: string): Promise<boolean> => {
    setIsChecking(true);
    setValidationError(null);
    
    try {
      // Validar formato primeiro
      const formatError = validateFormat(username);
      if (formatError) {
        setValidationError(formatError);
        setIsAvailable(false);
        return false;
      }

      // Verificar disponibilidade no banco
      const { data, error } = await supabase.rpc('is_username_available', {
        check_username: username.toLowerCase(),
        current_user_id: currentUserId || null
      });

      if (error) throw error;

      setIsAvailable(data);
      if (!data) {
        setValidationError("Este nome de usuário já está em uso");
      }
      
      return data;
    } catch (error) {
      logger.error('Error checking username:', error);
      setValidationError("Erro ao verificar disponibilidade");
      setIsAvailable(false);
      return false;
    } finally {
      setIsChecking(false);
    }
  }, [currentUserId]);

  const resetValidation = useCallback(() => {
    setIsChecking(false);
    setIsAvailable(null);
    setValidationError(null);
  }, []);

  return {
    isChecking,
    isAvailable,
    validationError,
    validateFormat,
    checkAvailability,
    resetValidation
  };
};
