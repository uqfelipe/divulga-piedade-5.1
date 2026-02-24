import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';
import { useAuth0 } from "@auth0/auth0-react";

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

export interface AppUser {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
}

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  signInWithEmailPassword: (email: string, password: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithGoogle: () => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithApple: () => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithFacebook: () => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signUpWithEmail: (email: string, password: string) => Promise<{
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
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Auth0 hooks
  const {
    isAuthenticated,
    isLoading: isAuth0Loading,
    user: auth0User,
    loginWithRedirect,
    logout: auth0Logout,
    getAccessTokenSilently,
  } = useAuth0();

  // Expose getAccessToken globally for the Supabase client
  const getAccessToken = useCallback(async (): Promise<string | null> => {
    try {
      const token = await getAccessTokenSilently();
      return token;
    } catch {
      return null;
    }
  }, [getAccessTokenSilently]);

  // Store the getter on window so Supabase client can use it
  useEffect(() => {
    (window as any).__getAuth0Token = getAccessToken;
    return () => {
      delete (window as any).__getAuth0Token;
    };
  }, [getAccessToken]);

  // Derive user state from Auth0
  useEffect(() => {
    if (isAuth0Loading) return;

    if (isAuthenticated && auth0User) {
      const appUser: AppUser = {
        id: auth0User.sub ?? '',
        email: auth0User.email ?? null,
        name: auth0User.name ?? auth0User.nickname ?? null,
        avatarUrl: auth0User.picture ?? null,
      };
      setUser(appUser);
      setIsLoading(false);

      // Provision profile in Supabase on first access
      supabase.rpc('get_my_uid').then(({ error }) => {
        if (error) {
          logger.error('Error provisioning profile via get_my_uid:', error);
        }
      });

      // Update IP
      updateUserIP(auth0User.sub ?? '');
    } else {
      setUser(null);
      setIsLoading(false);
    }
  }, [isAuthenticated, isAuth0Loading, auth0User]);

  const signInWithEmailPassword = async (_email: string, _password: string) => {
    try {
      // Auth0 Universal Login handles email/password
      await loginWithRedirect({
        authorizationParams: {
          login_hint: _email,
          screen_hint: 'login',
        },
      });
      return { error: null, data: null };
    } catch (error: any) {
      logger.error("Email sign-in error:", error);
      return { error: { message: error?.message || 'Erro na autenticação.' }, data: null };
    }
  };

  const signInWithOAuth = async (connection: string) => {
    try {
      await loginWithRedirect({
        authorizationParams: {
          connection,
        },
      });
      return { error: null, data: null };
    } catch (error: any) {
      logger.error(`OAuth sign-in error (${connection}):`, error);
      return { error: { message: error?.message || 'Erro na autenticação.' }, data: null };
    }
  };

  const signInWithGoogle = () => signInWithOAuth('google-oauth2');
  const signInWithApple = () => signInWithOAuth('apple');
  const signInWithFacebook = () => signInWithOAuth('facebook');

  const signUpWithEmail = async (_email: string, _password: string) => {
    try {
      await loginWithRedirect({
        authorizationParams: {
          login_hint: _email,
          screen_hint: 'signup',
        },
      });
      return { error: null, data: null };
    } catch (error: any) {
      logger.error("Email signup error:", error);
      return { error: { message: error?.message || 'Erro no cadastro.' }, data: null };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.functions.invoke("send-recovery-email", {
        body: { email: email.toLowerCase().trim() }
      });
      if (error) throw error;
      return { error: null, data: data };
    } catch (error: any) {
      logger.error("Password reset error:", error);
      return { error: { message: error?.message || 'Erro na recuperação de senha.' }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (_newPassword: string) => {
    // Auth0 password changes must be done through Auth0 dashboard or Management API
    return { error: { message: 'Para alterar a senha, use a opção "Esqueci a senha" no login.' }, data: null };
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    
    await cleanLogout({
      clearCart: true,
      clearAllCaches: false,
    });

    auth0Logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  };

  const value = {
    user,
    isLoading,
    signInWithEmailPassword,
    signInWithGoogle,
    signInWithApple,
    signInWithFacebook,
    signUpWithEmail,
    resetPassword,
    updatePassword,
    signOut: handleSignOut,
    getAccessToken,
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
