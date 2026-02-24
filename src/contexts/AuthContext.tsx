
import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';
import { useAuth as useClerkAuth, useUser as useClerkUser, useSignIn, useSignUp } from "@clerk/clerk-react";

// Helper to call the Clerk Auth Bridge edge function
const callClerkBridge = async (clerkToken: string, mode: 'google' | 'email'): Promise<{
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user_id: string;
}> => {
  const { data, error } = await supabase.functions.invoke('clerk-auth-bridge', {
    body: { clerkToken, mode },
  });

  if (error) {
    throw new Error(error.message || 'Erro na ponte de autenticação');
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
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
  signInWithApple: () => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithFacebook: () => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithMicrosoft: () => Promise<{
    error: any | null;
    data: any | null;
  }>;
  signInWithTikTok: () => Promise<{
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
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const bridgingRef = useRef(false);

  // Clerk hooks
  const { isSignedIn, isLoaded: isClerkLoaded, getToken: getClerkToken, signOut: clerkSignOut } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();
  const { signIn, setActive: setSignInActive } = useSignIn();
  const { signUp, setActive: setSignUpActive } = useSignUp();

  // With real Supabase sessions, autoRefreshToken handles refresh natively.
  // No manual scheduleTokenRefresh needed.

  // Bridge Clerk session to Supabase
  const bridgeToSupabase = useCallback(async () => {
    if (bridgingRef.current) return;
    bridgingRef.current = true;

    try {
      const clerkToken = await getClerkToken();
      if (!clerkToken) {
        logger.error('No Clerk token available');
        setIsLoading(false);
        bridgingRef.current = false;
        return;
      }

      const bridgeData = await callClerkBridge(clerkToken, 'google');

      await supabase.auth.setSession({
        access_token: bridgeData.access_token,
        refresh_token: bridgeData.refresh_token,
      });

      // Real Supabase sessions auto-refresh via autoRefreshToken
    } catch (err) {
      logger.error('Bridge to Supabase failed:', err);
      setIsLoading(false);
    } finally {
      bridgingRef.current = false;
    }
  }, [getClerkToken]);

  // Listen for Supabase auth state changes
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
      .then(({ data: { session } }) => {
        if (!mounted) return;
        setSession(session);
        setUser(session?.user ?? null);
        // Don't set isLoading false yet if Clerk is still loading
        if (isClerkLoaded && !isSignedIn) {
          setIsLoading(false);
        } else if (session) {
          setIsLoading(false);
        }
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
  }, [navigate, isClerkLoaded, isSignedIn]);

  // When Clerk auth state changes, bridge to Supabase
  useEffect(() => {
    if (!isClerkLoaded) return;

    if (isSignedIn && clerkUser && !session) {
      bridgeToSupabase();
    }

    if (!isSignedIn && isClerkLoaded && !session) {
      setIsLoading(false);
    }
  }, [isSignedIn, isClerkLoaded, clerkUser, session, bridgeToSupabase]);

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
        // Bridge will be triggered by the effect watching isSignedIn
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
  const signInWithMicrosoft = () => signInWithOAuth('oauth_microsoft', 'Microsoft');
  const signInWithTikTok = () => signInWithOAuth('oauth_tiktok', 'TikTok');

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
        // Prepare email verification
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
      // Use the existing send-recovery-email edge function (independent of auth provider)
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
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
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
    session,
    isLoading,
    signInWithEmailPassword,
    signInWithGoogle,
    signInWithApple,
    signInWithFacebook,
    signInWithMicrosoft,
    signInWithTikTok,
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
