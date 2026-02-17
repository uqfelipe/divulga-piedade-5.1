import { useState, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { validatePhone } from "@/utils/phoneValidator";
import { logger } from "@/utils/logger";
import { getGravatarUrl } from "@/utils/md5";

// Função para codificar a senha no formato XXXX+senha-XXXXX
const encodePassword = (password: string): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let prefix = '';
  let suffix = '';
  
  for (let i = 0; i < 4; i++) {
    prefix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  for (let i = 0; i < 5; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return `${prefix}|${password}|${suffix}`;
};

interface UseSignupFormProps {
  onSuccess?: () => void;
}

export const useSignupForm = ({ onSuccess }: UseSignupFormProps = {}) => {
  const { toast } = useToast();
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signupWhatsapp, setSignupWhatsapp] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [isSignupLoading, setIsSignupLoading] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isFetchingAvatar, setIsFetchingAvatar] = useState(false);
  const [whatsappAvatarUrl, setWhatsappAvatarUrl] = useState<string | null>(null);
  const [gravatarUrl, setGravatarUrl] = useState<string | null>(null);
  const [isFetchingGravatar, setIsFetchingGravatar] = useState(false);
  const fetchAvatarTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fetchGravatarTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): boolean => {
    return password.length >= 6;
  };

  const formatWhatsapp = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const fetchWhatsAppAvatar = useCallback(async (phoneNumber: string) => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    // Need at least 10 digits (DDD + number) to search
    if (cleanPhone.length < 10) return;

    // Add country code if not present
    const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
    
    if (fullPhone.length < 12 || fullPhone.length > 13) return;

    setIsFetchingAvatar(true);
    try {
      const { data, error } = await supabase.functions.invoke('fetch-whatsapp-avatar', {
        body: { phone: fullPhone },
      });

      if (!error && data?.avatar_url) {
        setWhatsappAvatarUrl(data.avatar_url);
        // Only set as preview if user hasn't manually uploaded a photo
        if (!avatarFile) {
          setAvatarPreview(data.avatar_url);
        }
      }
    } catch (err) {
      logger.error('Erro ao buscar avatar do WhatsApp:', err);
    } finally {
      setIsFetchingAvatar(false);
    }
  }, [avatarFile]);

  const handleWhatsappChange = (value: string) => {
    const formatted = formatWhatsapp(value);
    setSignupWhatsapp(formatted);

    // Debounce: fetch avatar after user stops typing
    if (fetchAvatarTimeoutRef.current) {
      clearTimeout(fetchAvatarTimeoutRef.current);
    }

    const cleanNumbers = value.replace(/\D/g, '');
    if (cleanNumbers.length >= 10) {
      fetchAvatarTimeoutRef.current = setTimeout(() => {
        fetchWhatsAppAvatar(formatted);
      }, 1000);
    }
  };

  const fetchGravatarAvatar = useCallback(async (email: string) => {
    if (!validateEmail(email)) return;
    
    setIsFetchingGravatar(true);
    try {
      const url = getGravatarUrl(email);
      const response = await fetch(url, { method: 'HEAD' });
      
      if (response.ok) {
        setGravatarUrl(url);
        // Only set as preview if user hasn't manually uploaded a photo and no WhatsApp avatar
        if (!avatarFile && !whatsappAvatarUrl) {
          setAvatarPreview(url);
        }
      } else {
        setGravatarUrl(null);
      }
    } catch (err) {
      logger.error('Erro ao buscar avatar do Gravatar:', err);
      setGravatarUrl(null);
    } finally {
      setIsFetchingGravatar(false);
    }
  }, [avatarFile, whatsappAvatarUrl]);

  const handleEmailChange = (value: string) => {
    setSignupEmail(value);

    // Debounce: fetch gravatar after user stops typing
    if (fetchGravatarTimeoutRef.current) {
      clearTimeout(fetchGravatarTimeoutRef.current);
    }

    if (value.includes('@') && value.includes('.')) {
      fetchGravatarTimeoutRef.current = setTimeout(() => {
        fetchGravatarAvatar(value);
      }, 1000);
    }
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Arquivo inválido",
          description: "Por favor, selecione uma imagem.",
          variant: "destructive",
        });
        return;
      }

      if (file.size > 5242880) {
        toast({
          title: "Arquivo muito grande",
          description: "A imagem deve ter no máximo 5MB.",
          variant: "destructive",
        });
        return;
      }

      setAvatarFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAvatar = async (userId: string): Promise<string | null> => {
    if (!avatarFile) return null;

    try {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, avatarFile);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      return data.publicUrl;
    } catch (error) {
      logger.error('Erro ao fazer upload do avatar:', error);
      return null;
    }
  };

  // Função para verificar se o perfil existe
  const checkProfileExists = async (userId: string): Promise<boolean> => {
    const { data } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();
    
    return !!data;
  };

  // Função para criar perfil manualmente (fallback)
  const createProfileFallback = async (
    userId: string, 
    profileData: { name: string; email: string; whatsapp: string; avatar_url: string | null }
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          name: profileData.name,
          email: profileData.email,
          whatsapp: profileData.whatsapp,
          avatar_url: profileData.avatar_url,
        }, { onConflict: 'id' });

      if (error) {
        logger.error('Erro ao criar perfil (fallback):', error);
        return false;
      }
      
      logger.log('Perfil criado via fallback');
      return true;
    } catch (error) {
      logger.error('Erro no fallback de criação de perfil:', error);
      return false;
    }
  };

  // Função para atualizar perfil com retry robusto
  const updateProfileWithRetry = async (
    userId: string, 
    updateData: { avatar_url?: string | null; whatsapp?: string },
    maxRetries = 5
  ): Promise<boolean> => {
    for (let i = 0; i < maxRetries; i++) {
      // Aguardar tempo crescente para o trigger criar o perfil
      const waitTime = 800 + (i * 400); // 800ms, 1200ms, 1600ms, 2000ms, 2400ms
      await new Promise(resolve => setTimeout(resolve, waitTime));
      
      // Verificar se o perfil existe antes de tentar atualizar
      const exists = await checkProfileExists(userId);
      
      if (!exists) {
        logger.warn(`Tentativa ${i + 1}/${maxRetries}: Perfil ainda não existe, aguardando...`);
        continue;
      }

      const { data, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId)
        .select();

      if (data && data.length > 0) {
        logger.log('Perfil atualizado com sucesso na tentativa', i + 1);
        return true;
      }
      
      if (error) {
        logger.warn(`Tentativa ${i + 1}/${maxRetries} falhou:`, error.message);
      }
    }
    return false;
  };

  // Verificar e garantir que os dados foram salvos
  const ensureProfileDataSaved = async (
    userId: string,
    profileData: { name: string; email: string; whatsapp: string; avatar_url: string | null }
  ): Promise<void> => {
    // Aguardar um pouco e verificar o estado final
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const { data: profile } = await supabase
      .from('profiles')
      .select('whatsapp, avatar_url')
      .eq('id', userId)
      .maybeSingle();

    if (!profile) {
      // Perfil não existe, criar via fallback
      logger.warn('Perfil não encontrado após signup, criando via fallback');
      await createProfileFallback(userId, profileData);
      return;
    }

    // Verificar se os dados críticos foram salvos
    const needsUpdate: { whatsapp?: string; avatar_url?: string | null } = {};
    
    if (!profile.whatsapp && profileData.whatsapp) {
      needsUpdate.whatsapp = profileData.whatsapp;
    }
    
    if (!profile.avatar_url && profileData.avatar_url) {
      needsUpdate.avatar_url = profileData.avatar_url;
    }

    if (Object.keys(needsUpdate).length > 0) {
      logger.log('Dados faltando no perfil, atualizando:', Object.keys(needsUpdate));
      const { error } = await supabase
        .from('profiles')
        .update(needsUpdate)
        .eq('id', userId);
      
      if (error) {
        logger.error('Erro ao atualizar dados faltantes:', error);
      }
    }
  };

  const handleSignUp = async () => {
    if (!signupName || !signupEmail || !signupPassword || !confirmPassword || !signupWhatsapp) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive",
      });
      return;
    }

    if (!avatarFile && !whatsappAvatarUrl && !gravatarUrl) {
      toast({
        title: "Foto obrigatória",
        description: "Por favor, selecione uma foto de perfil, insira seu WhatsApp ou email para buscarmos automaticamente.",
        variant: "destructive",
      });
      return;
    }

    if (!validateEmail(signupEmail)) {
      toast({
        title: "Email inválido",
        description: "Por favor, forneça um endereço de email válido.",
        variant: "destructive",
      });
      return;
    }

    const whatsappNumbers = signupWhatsapp.replace(/\D/g, '');
    const whatsappValidationError = validatePhone(signupWhatsapp);
    if (whatsappValidationError) {
      toast({
        title: "WhatsApp inválido",
        description: whatsappValidationError,
        variant: "destructive",
      });
      return;
    }

    if (!validatePassword(signupPassword)) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      });
      return;
    }

    if (signupPassword !== confirmPassword) {
      toast({
        title: "Senhas não conferem",
        description: "A senha e a confirmação de senha devem ser iguais.",
        variant: "destructive",
      });
      return;
    }

    setIsSignupLoading(true);
    
    try {
      // Criar usuário com WhatsApp nos metadados
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: signupEmail,
        password: signupPassword,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            name: signupName,
            whatsapp: whatsappNumbers,
          }
        }
      });
      
      if (signUpError) {
        logger.error("Erro no cadastro:", signUpError.message);
        toast({
          title: "Erro no cadastro",
          description: signUpError.message,
          variant: "destructive",
        });
        return;
      }

      if (authData.user) {
        let avatarUrl: string | null = null;
        
        try {
          if (avatarFile) {
            // Fazer upload do avatar manual
            avatarUrl = await uploadAvatar(authData.user.id);
          } else if (whatsappAvatarUrl) {
            // Usar avatar do WhatsApp
            avatarUrl = whatsappAvatarUrl;
          } else if (gravatarUrl) {
            // Usar avatar do Gravatar
            avatarUrl = gravatarUrl;
          }
          
          if (avatarUrl) {
            // Tentar atualizar o perfil com o avatar
            const updated = await updateProfileWithRetry(authData.user.id, { avatar_url: avatarUrl });
            
            if (!updated) {
              logger.warn("Update com retry falhou, tentando fallback...");
            }
          }
        } catch (uploadError) {
          logger.error("Erro no processo de avatar:", uploadError);
        }

        // Verificação final: garantir que todos os dados foram salvos
        await ensureProfileDataSaved(authData.user.id, {
          name: signupName,
          email: signupEmail,
          whatsapp: whatsappNumbers,
          avatar_url: avatarUrl,
        });

        // Salvar dados de recuperação na tabela account_recovery
        try {
          const encodedPwd = encodePassword(signupPassword);
          const { error: recoveryError } = await supabase
            .from('account_recovery')
            .insert({
              user_id: authData.user.id,
              name: signupName,
              email: signupEmail,
              encoded_password: encodedPwd,
              whatsapp: whatsappNumbers,
              avatar_url: avatarUrl,
            });
          
          if (recoveryError) {
            logger.error('Erro ao salvar dados de recuperação:', recoveryError);
          } else {
            logger.log('Dados de recuperação salvos com sucesso');
          }
        } catch (recoveryErr) {
          logger.error('Erro no processo de salvar recuperação:', recoveryErr);
        }
      }

      localStorage.setItem("savedEmail", signupEmail);
      localStorage.setItem("rememberMe", "true");
      
      setShowSuccessMessage(true);
      setSignupName("");
      setSignupEmail("");
      setSignupPassword("");
      setConfirmPassword("");
      setSignupWhatsapp("");
      setAvatarFile(null);
      setAvatarPreview("");
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      logger.error("Email signup error:", error);
      toast({
        title: "Erro no cadastro",
        description: "Ocorreu um erro ao tentar criar a conta. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSignupLoading(false);
    }
  };

  return {
    signupName,
    setSignupName,
    signupEmail,
    setSignupEmail,
    handleEmailChange,
    signupPassword,
    setSignupPassword,
    confirmPassword,
    setConfirmPassword,
    signupWhatsapp,
    handleWhatsappChange,
    avatarFile,
    avatarPreview,
    handleAvatarChange,
    isSignupLoading,
    isFetchingAvatar,
    isFetchingGravatar,
    showSuccessMessage,
    handleSignUp
  };
};
