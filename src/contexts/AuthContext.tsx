
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';
import { useAuth as useClerkAuth, useUser as useClerkUser, useSignIn, useSignUp } from "@clerk/clerk-react";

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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Clerk hooks
  const { isSignedIn, isLoaded: isClerkLoaded, signOut: clerkSignOut } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();
  const { signIn, setActive: setSignInActive } = useSignIn();
  const { signUp, setActive: setSignUpActive } = useSignUp();

  // Derive user state from Clerk
  useEffect(() => {
    if (!isClerkLoaded) return;

    if (isSignedIn && clerkUser) {
      const appUser: AppUser = {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress ?? null,
        name: clerkUser.fullName ?? clerkUser.firstName ?? null,
        avatarUrl: clerkUser.imageUrl ?? null,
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
      updateUserIP(clerkUser.id);
    } else {
      setUser(null);
      setIsLoading(false);
    }
  }, [isSignedIn, isClerkLoaded, clerkUser]);

  const signInWithEmailPassword = async (email: string, password: string) => {
    try {
      setIsLoading(true);

      if (!signIn) {
        return { error: { message: 'Serviço de autenticação não disponível.' }, data: null };
      }

      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === 'complete' && result.createdSessionId) {
        await setSignInActive!({ session: result.createdSessionId });
        return { error: null, data: result };
      }

      return { error: { message: 'Login incompleto. Verifique seu email.' }, data: null };
    } catch (error: any) {
      logger.error("Email sign-in error:", error);
      const message = error?.errors?.[0]?.longMessage || error?.message || 'Erro na autenticação. Tente novamente.';
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithOAuth = async (strategy: string, providerName: string) => {
    try {
      setIsLoading(true);

      if (!signIn || !signUp) {
        return { error: { message: 'Serviço de autenticação não disponível.' }, data: null };
      }

      try {
        await signIn.authenticateWithRedirect({
          strategy: strategy as any,
          redirectUrl: '/sso-callback',
          redirectUrlComplete: '/',
        });
      } catch (signInError: any) {
        logger.log(`Sign-in redirect failed for ${providerName}, trying sign-up:`, signInError);
        await signUp.authenticateWithRedirect({
          strategy: strategy as any,
          redirectUrl: '/sso-callback',
          redirectUrlComplete: '/',
        });
      }

      return { error: null, data: null };
    } catch (error: any) {
      logger.error(`${providerName} sign-in error:`, error);
      const message = error?.errors?.[0]?.longMessage || error?.message || `Erro ao fazer login com ${providerName}.`;
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = () => signInWithOAuth('oauth_google', 'Google');
  const signInWithApple = () => signInWithOAuth('oauth_apple', 'Apple');
  const signInWithFacebook = () => signInWithOAuth('oauth_facebook', 'Facebook');

  const signUpWithEmail = async (email: string, password: string) => {
    try {
      setIsLoading(true);

      if (!signUp) {
        return { error: { message: 'Serviço de cadastro não disponível.' }, data: null };
      }

      const result = await signUp.create({
        emailAddress: email,
        password,
      });

      if (result.status === 'complete' && result.createdSessionId) {
        await setSignUpActive!({ session: result.createdSessionId });
        return { error: null, data: result };
      }

      // May need email verification
      if (result.status === 'missing_requirements') {
        await result.prepareEmailAddressVerification({ strategy: 'email_code' });
        return { error: null, data: { needsVerification: true, signUp: result } };
      }

      return { error: null, data: result };
    } catch (error: any) {
      logger.error("Email signup error:", error);
      const message = error?.errors?.[0]?.longMessage || error?.message || 'Erro no cadastro.';
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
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

  const updatePassword = async (newPassword: string) => {
    try {
      setIsLoading(true);
      if (!clerkUser) {
        return { error: { message: 'Nenhum usuário autenticado.' }, data: null };
      }
      await clerkUser.updatePassword({ newPassword });
      return { error: null, data: { user: clerkUser } };
    } catch (error: any) {
      logger.error("Password update error:", error);
      const message = error?.errors?.[0]?.longMessage || error?.message || 'Erro ao alterar senha.';
      return { error: { message }, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    
    await cleanLogout({
      clearCart: true,
      clearAllCaches: false,
    });
    try {
      await clerkSignOut();
    } catch (err) {
      logger.error('Clerk signOut error:', err);
    }
    navigate('/');
    setIsLoading(false);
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
