
import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, updatePassword as firebaseUpdatePassword, onAuthStateChanged } from "firebase/auth";
import { firebaseAuth, googleProvider } from "@/lib/firebase";

const normalizeGoogleError = (error: any): string => {
  const code = error?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Login cancelado. Você fechou a janela antes de concluir.';
    case 'auth/cancelled-popup-request':
      return 'Apenas uma janela de login pode ser aberta por vez.';
    case 'auth/network-request-failed':
      return 'Erro de conexão. Verifique sua internet e tente novamente.';
    case 'auth/unauthorized-domain':
      return 'Este domínio não está autorizado para login com Google. Contate o suporte.';
    case 'auth/popup-blocked':
      return 'O popup foi bloqueado pelo navegador. Permita popups e tente novamente.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email ou senha incorretos.';
    case 'auth/email-already-in-use':
      return 'Este email já está cadastrado.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
    default:
      return error?.message || 'Erro na autenticação. Tente novamente.';
  }
};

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

// Helper to call the Firebase Auth Bridge edge function
const callFirebaseBridge = async (idToken: string, mode: 'google' | 'email'): Promise<{
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user_id: string;
}> => {
  const { data, error } = await supabase.functions.invoke('firebase-auth-bridge', {
    body: { idToken, mode },
  });
  
  if (error) {
    throw new Error(error.message || 'Erro na ponte de autenticação');
  }
  
  if (data?.error) {
    throw new Error(data.error);
  }
  
  return data;
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signInWithEmailPassword: (email: string, password: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithGoogle: () => Promise<{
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

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Schedule token refresh before expiry
  const scheduleTokenRefresh = useCallback(async (expiresIn: number) => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    
    // Refresh 5 minutes before expiry
    const refreshMs = Math.max((expiresIn - 300) * 1000, 60000);
    
    refreshTimerRef.current = setTimeout(async () => {
      try {
        const firebaseUser = firebaseAuth.currentUser;
        if (!firebaseUser) return;
        
        const idToken = await firebaseUser.getIdToken(true);
        const bridgeData = await callFirebaseBridge(idToken, 'email');
        
        await supabase.auth.setSession({
          access_token: bridgeData.access_token,
          refresh_token: bridgeData.refresh_token,
        });
        
        scheduleTokenRefresh(bridgeData.expires_in);
      } catch (err) {
        logger.error('Token refresh failed:', err);
      }
    }, refreshMs);
  }, []);

  useEffect(() => {
    let mounted = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      setSession(session);
      setUser(session?.user ?? null);

      if (event === 'SIGNED_OUT') {
        navigate('/login');
      }

      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        setTimeout(() => {
          updateUserIP(session.user.id);
        }, 0);
      }

      setIsLoading(false);
    });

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
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [navigate]);

  const signInWithEmailPassword = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      
      // Sign in with Firebase
      const firebaseResult = await signInWithEmailAndPassword(firebaseAuth, email, password);
      const idToken = await firebaseResult.user.getIdToken();
      
      // Bridge to Supabase
      const bridgeData = await callFirebaseBridge(idToken, 'email');
      
      // Set Supabase session
      const response = await supabase.auth.setSession({
        access_token: bridgeData.access_token,
        refresh_token: bridgeData.refresh_token,
      });
      
      scheduleTokenRefresh(bridgeData.expires_in);
      
      return response;
    } catch (error: any) {
      logger.error("Email sign-in error:", error);
      const message = normalizeGoogleError(error);
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setIsLoading(true);
      
      // Sign in with Firebase Google popup
      const result = await signInWithPopup(firebaseAuth, googleProvider);
      const idToken = await result.user.getIdToken();

      if (!idToken) {
        return { error: { message: 'Não foi possível obter o token do Google.' }, data: null };
      }

      // Bridge to Supabase
      const bridgeData = await callFirebaseBridge(idToken, 'google');

      // Set Supabase session
      const response = await supabase.auth.setSession({
        access_token: bridgeData.access_token,
        refresh_token: bridgeData.refresh_token,
      });
      
      scheduleTokenRefresh(bridgeData.expires_in);

      return response;
    } catch (error: any) {
      logger.error("Google sign-in error:", error);
      const message = normalizeGoogleError(error);
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setIsLoading(true);
      // Use Firebase password reset
      await sendPasswordResetEmail(firebaseAuth, email);
      return { error: null, data: {} };
    } catch (error: any) {
      logger.error("Password reset error:", error);
      const message = normalizeGoogleError(error);
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      setIsLoading(true);
      const firebaseUser = firebaseAuth.currentUser;
      if (!firebaseUser) {
        return { error: { message: 'Nenhum usuário autenticado.' }, data: null };
      }
      await firebaseUpdatePassword(firebaseUser, newPassword);
      return { error: null, data: { user: firebaseUser } };
    } catch (error: any) {
      logger.error("Password update error:", error);
      const message = normalizeGoogleError(error);
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    await cleanLogout({
      clearCart: true,
      clearAllCaches: false,
    });
    navigate('/');
    setIsLoading(false);
  };

  const value = {
    user,
    session,
    isLoading,
    signInWithEmailPassword,
    signInWithGoogle,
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
