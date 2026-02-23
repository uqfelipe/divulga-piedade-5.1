
import { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { firebaseAuth, googleProvider } from "@/lib/firebase";

// Função para obter o IP do usuário
const getUserIP = async (): Promise<string | null> => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    logger.error('Erro ao obter IP:', error);
    return null;
  }
};

// Função para atualizar o IP no perfil
const updateUserIP = async (userId: string) => {
  const ip = await getUserIP();
  if (ip) {
    const { error } = await supabase
      .from('profiles')
      .update({ ip_rede: ip } as any)
      .eq('id', userId);
    
    if (error) {
      logger.error('Erro ao atualizar IP:', error);
    }
  }
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signInWithGoogle: () => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithEmailPassword: (email: string, password: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  resetPassword: (email: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  updatePassword: (newPassword: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signOut: () => Promise<void>;
}

// Normaliza erros do Firebase/Google em mensagens legíveis
const normalizeGoogleError = (error: any) => {
  const code = error?.code || '';
  const message = error?.message || '';

  const errorMap: Record<string, string> = {
    'auth/popup-closed-by-user': 'Você fechou a janela de login. Tente novamente.',
    'auth/popup-blocked': 'O popup de login foi bloqueado pelo navegador. Permita popups e tente novamente.',
    'auth/cancelled-popup-request': 'Login cancelado. Tente novamente.',
    'auth/network-request-failed': 'Sem conexão com a internet. Verifique sua rede e tente novamente.',
    'auth/user-disabled': 'Esta conta foi desativada. Entre em contato com o suporte.',
    'auth/account-exists-with-different-credential': 'Já existe uma conta com este email usando outro método de login.',
  };

  if (errorMap[code]) {
    return { ...error, message: errorMap[code] };
  }

  // Detectar redirect_uri_mismatch ou erros de configuração OAuth
  if (message.includes('redirect_uri_mismatch') || message.includes('400')) {
    return {
      ...error,
      message: 'Erro de configuração do login com Google. Por favor, tente novamente mais tarde ou use email e senha.',
    };
  }

  return {
    ...error,
    message: error?.message || 'Ocorreu um erro ao tentar fazer login com o Google.',
  };
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  


  useEffect(() => {
    let mounted = true;

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      setSession(session);
      setUser(session?.user ?? null);

      if (event === 'SIGNED_OUT') {
        navigate('/login');
      }

      // Atualizar IP quando o usuário faz login
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        setTimeout(() => {
          updateUserIP(session.user.id);
        }, 0);
      }

      // Ensure loading ends on any auth event
      setIsLoading(false);
    });

    // THEN get existing session
    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        if (!mounted) return;
        if (error) {
          logger.error('Error getting session:', error);
        }
        setSession(session);
        setUser(session?.user ?? null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        logger.error('Auth initialization error:', err);
        setIsLoading(false);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const signInWithGoogle = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const idToken = credential?.idToken;

      if (!idToken) {
        throw new Error('Não foi possível obter o token do Google');
      }
      
      const response = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });

      if (response.error) {
        setIsLoading(false);
        return response;
      }

      navigate('/');
      setIsLoading(false);
      return response;
    } catch (error: any) {
      logger.error('Google sign-in error:', {
        code: error?.code,
        message: error?.message,
        origin: error?.code?.startsWith?.('auth/') ? 'Firebase' : 'Supabase',
      });
      setIsLoading(false);

      // Normalizar erros conhecidos em mensagens amigáveis
      const friendlyError = normalizeGoogleError(error);
      return { error: friendlyError, data: null };
    }
  };

  const signInWithEmailPassword = async (email: string, password: string) => {
    setIsLoading(true);
    const response = await supabase.auth.signInWithPassword({
      email,
      password
    });
    setIsLoading(false);
    return response;
  };

  const resetPassword = async (email: string) => {
    try {
      setIsLoading(true);
      const response = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      return response;
    } catch (error) {
      logger.error("Password reset error:", error);
      return { error, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      setIsLoading(true);
      const response = await supabase.auth.updateUser({
        password: newPassword
      });
      return response;
    } catch (error) {
      logger.error("Password update error:", error);
      return { error, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    
    // Usar função de logout limpo
    await cleanLogout({
      clearCart: true,
      clearAllCaches: false, // Manter caches públicos
    });
    
    navigate('/');
    setIsLoading(false);
  };

  const value = {
    user,
    session,
    isLoading,
    signInWithGoogle,
    signInWithEmailPassword,
    resetPassword,
    updatePassword,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
