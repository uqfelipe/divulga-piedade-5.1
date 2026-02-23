
import { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';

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

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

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
    };
  }, [navigate]);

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
