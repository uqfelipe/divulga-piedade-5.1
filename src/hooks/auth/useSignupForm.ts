import { useState, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { validatePhone } from "@/utils/phoneValidator";
import { logger } from "@/utils/logger";
import { uploadImagem } from "@/services/uploadImage";
import { useAuth } from "@/contexts/AuthContext";

// Função para codificar a senha no formato XXXX+senha-XXXXX
const encodePassword = (password: string): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let prefix = '';
  let suffix = '';
  for (let i = 0; i < 4; i++) prefix += chars.charAt(Math.floor(Math.random() * chars.length));
  for (let i = 0; i < 5; i++) suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  return `${prefix}|${password}|${suffix}`;
};

interface UseSignupFormProps {
  onSuccess?: () => void;
}

export const useSignupForm = ({ onSuccess }: UseSignupFormProps = {}) => {
  const { toast } = useToast();
  const { signUpWithEmail } = useAuth();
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
  const fetchAvatarTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const validateEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password: string): boolean => password.length >= 6;

  const formatWhatsapp = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const fetchWhatsAppAvatar = useCallback(async (phoneNumber: string) => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length < 10) return;
    const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
    if (fullPhone.length < 12 || fullPhone.length > 13) return;

    setIsFetchingAvatar(true);
    try {
      const { data, error } = await supabase.functions.invoke('fetch-whatsapp-avatar', {
        body: { phone: fullPhone },
      });
      if (!error && data?.avatar_url) {
        setWhatsappAvatarUrl(data.avatar_url);
        if (!avatarFile) setAvatarPreview(data.avatar_url);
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
    if (fetchAvatarTimeoutRef.current) clearTimeout(fetchAvatarTimeoutRef.current);
    const cleanNumbers = value.replace(/\D/g, '');
    if (cleanNumbers.length >= 10) {
      fetchAvatarTimeoutRef.current = setTimeout(() => fetchWhatsAppAvatar(formatted), 1000);
    }
  };

  const handleEmailChange = (value: string) => setSignupEmail(value);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: "Arquivo inválido", description: "Por favor, selecione uma imagem.", variant: "destructive" });
        return;
      }
      if (file.size > 5242880) {
        toast({ title: "Arquivo muito grande", description: "A imagem deve ter no máximo 5MB.", variant: "destructive" });
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const uploadAvatar = async (userId: string): Promise<string | null> => {
    if (!avatarFile) return null;
    try {
      const { url } = await uploadImagem(avatarFile, 'avatars', userId);
      return url;
    } catch (error) {
      logger.error('Erro ao fazer upload do avatar:', error);
      return null;
    }
  };

  const checkProfileExists = async (userId: string): Promise<boolean> => {
    const { data } = await supabase.from('profiles').select('id').eq('id', userId).maybeSingle();
    return !!data;
  };

  const createProfileFallback = async (
    userId: string,
    profileData: { name: string; email: string; whatsapp: string; avatar_url: string | null }
  ): Promise<boolean> => {
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: userId, name: profileData.name, email: profileData.email,
        whatsapp: profileData.whatsapp, avatar_url: profileData.avatar_url,
      }, { onConflict: 'id' });
      if (error) { logger.error('Erro ao criar perfil (fallback):', error); return false; }
      return true;
    } catch (error) {
      logger.error('Erro no fallback de criação de perfil:', error);
      return false;
    }
  };

  const updateProfileWithRetry = async (
    userId: string,
    updateData: { avatar_url?: string | null; whatsapp?: string },
    maxRetries = 5
  ): Promise<boolean> => {
    for (let i = 0; i < maxRetries; i++) {
      const waitTime = 800 + (i * 400);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      const exists = await checkProfileExists(userId);
      if (!exists) { logger.warn(`Tentativa ${i + 1}/${maxRetries}: Perfil ainda não existe`); continue; }
      const { data, error } = await supabase.from('profiles').update(updateData).eq('id', userId).select();
      if (data && data.length > 0) return true;
      if (error) logger.warn(`Tentativa ${i + 1}/${maxRetries} falhou:`, error.message);
    }
    return false;
  };

  const ensureProfileDataSaved = async (
    userId: string,
    profileData: { name: string; email: string; whatsapp: string; avatar_url: string | null }
  ): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const { data: profile } = await supabase.from('profiles').select('whatsapp, avatar_url').eq('id', userId).maybeSingle();
    if (!profile) { await createProfileFallback(userId, profileData); return; }
    const needsUpdate: { whatsapp?: string; avatar_url?: string | null } = {};
    if (!profile.whatsapp && profileData.whatsapp) needsUpdate.whatsapp = profileData.whatsapp;
    if (!profile.avatar_url && profileData.avatar_url) needsUpdate.avatar_url = profileData.avatar_url;
    if (Object.keys(needsUpdate).length > 0) {
      const { error } = await supabase.from('profiles').update(needsUpdate).eq('id', userId);
      if (error) logger.error('Erro ao atualizar dados faltantes:', error);
    }
  };

  const handleSignUp = async () => {
    if (!signupName || !signupEmail || !signupPassword || !confirmPassword || !signupWhatsapp) {
      toast({ title: "Campos obrigatórios", description: "Por favor, preencha todos os campos.", variant: "destructive" });
      return;
    }
    if (!avatarFile && !whatsappAvatarUrl) {
      toast({ title: "Foto obrigatória", description: "Por favor, selecione uma foto de perfil ou insira seu WhatsApp para buscarmos automaticamente.", variant: "destructive" });
      return;
    }
    if (!validateEmail(signupEmail)) {
      toast({ title: "Email inválido", description: "Por favor, forneça um endereço de email válido.", variant: "destructive" });
      return;
    }
    const whatsappNumbers = signupWhatsapp.replace(/\D/g, '');
    const whatsappValidationError = validatePhone(signupWhatsapp);
    if (whatsappValidationError) {
      toast({ title: "WhatsApp inválido", description: whatsappValidationError, variant: "destructive" });
      return;
    }
    if (!validatePassword(signupPassword)) {
      toast({ title: "Senha muito curta", description: "A senha deve ter pelo menos 6 caracteres.", variant: "destructive" });
      return;
    }
    if (signupPassword !== confirmPassword) {
      toast({ title: "Senhas não conferem", description: "A senha e a confirmação de senha devem ser iguais.", variant: "destructive" });
      return;
    }

    setIsSignupLoading(true);

    try {
      // 1. Create user via Clerk
      const { error: signUpError, data: signUpData } = await signUpWithEmail(signupEmail, signupPassword);

      if (signUpError) {
        toast({ title: "Erro no cadastro", description: signUpError.message, variant: "destructive" });
        return;
      }

      if (signUpData?.needsVerification) {
        toast({ title: "Verificação necessária", description: "Verifique seu email para confirmar o cadastro.", variant: "destructive" });
        return;
      }

      // 2. Wait for bridge to complete (session should be set by AuthContext effect)
      // Give it time to bridge
      await new Promise(resolve => setTimeout(resolve, 3000));

      // 3. Get the current session to find user ID
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;

      if (userId) {
        let avatarUrl: string | null = null;
        try {
          if (avatarFile) {
            avatarUrl = await uploadAvatar(userId);
          } else if (whatsappAvatarUrl) {
            avatarUrl = whatsappAvatarUrl;
          }
          if (avatarUrl) {
            await updateProfileWithRetry(userId, { avatar_url: avatarUrl });
          }
        } catch (uploadError) {
          logger.error("Erro no processo de avatar:", uploadError);
        }

        await ensureProfileDataSaved(userId, {
          name: signupName, email: signupEmail,
          whatsapp: whatsappNumbers, avatar_url: avatarUrl,
        });

        // Save recovery data
        try {
          const encodedPwd = encodePassword(signupPassword);
          await supabase.from('account_recovery').insert({
            user_id: userId, name: signupName, email: signupEmail,
            encoded_password: encodedPwd, whatsapp: whatsappNumbers, avatar_url: avatarUrl,
          });
        } catch (recoveryErr) {
          logger.error('Erro ao salvar dados de recuperação:', recoveryErr);
        }
      }

      localStorage.setItem("savedEmail", signupEmail);
      localStorage.setItem("rememberMe", "true");

      setShowSuccessMessage(true);
      setSignupName(""); setSignupEmail(""); setSignupPassword("");
      setConfirmPassword(""); setSignupWhatsapp("");
      setAvatarFile(null); setAvatarPreview("");

      if (onSuccess) onSuccess();
    } catch (error) {
      logger.error("Email signup error:", error);
      toast({ title: "Erro no cadastro", description: "Ocorreu um erro ao tentar criar a conta. Tente novamente.", variant: "destructive" });
    } finally {
      setIsSignupLoading(false);
    }
  };

  return {
    signupName, setSignupName, signupEmail, setSignupEmail, handleEmailChange,
    signupPassword, setSignupPassword, confirmPassword, setConfirmPassword,
    signupWhatsapp, handleWhatsappChange, avatarFile, avatarPreview, handleAvatarChange,
    isSignupLoading, isFetchingAvatar, showSuccessMessage, handleSignUp,
  };
};
