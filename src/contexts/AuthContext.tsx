import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { supabase, setAccessTokenProvider } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';
import { useAuth as useClerkAuth, useUser as useClerkUser, useSignIn, useSignUp } from "@clerk/react-router";

// Tipo compatível com o Supabase User para manter compatibilidade com todo o app
interface CompatUser {
  id: string;
  email?: string;
  user_metadata: {
    name?: string;
    avatar_url?: string;
    full_name?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

// Tipo compatível com Session para manter session.access_token funcionando
interface CompatSession {
  access_token: string;
  [key: string]: any;
}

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
  user: CompatUser | null;
  session: CompatSession | null;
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
  signUpWithEmail: (email: string, password: string, name: string) => Promise<{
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
  const [user, setUser] = useState<CompatUser | null>(null);
  const [session, setSession] = useState<CompatSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const resolvedRef = useRef(false);
  const ipUpdatedRef = useRef(false);

  // Clerk hooks
  const { isSignedIn, isLoaded: isClerkLoaded, getToken: getClerkToken, signOut: clerkSignOut } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();
  const { signIn, setActive: setSignInActive } = useSignIn();
  const { signUp, setActive: setSignUpActive } = useSignUp();

  // Configure the access token provider for Supabase Third-Party Auth
  useEffect(() => {
    setAccessTokenProvider(async () => {
      try {
        const token = await getClerkToken();
        return token;
      } catch {
        return null;
      }
    });
  }, [getClerkToken]);

  // Resolve Supabase user ID when Clerk is signed in
  const resolveSupabaseUser = useCallback(async () => {
    if (resolvedRef.current) return;
    if (!isSignedIn || !clerkUser) return;

    resolvedRef.current = true;

    try {
      // Get Clerk token to build compat session
      const clerkToken = await getClerkToken();
      if (!clerkToken) {
        logger.error('No Clerk token available');
        setIsLoading(false);
        resolvedRef.current = false;
        return;
      }

      // Use RPC to get the Supabase UUID (Third-Party Auth auto-creates the user via PostgREST)
      const { data: supabaseUid, error } = await supabase.rpc('get_my_uid');

      if (error || !supabaseUid) {
        logger.error('Failed to get Supabase UID:', error);
        setIsLoading(false);
        resolvedRef.current = false;
        return;
      }

      const email = clerkUser.primaryEmailAddress?.emailAddress || '';
      const name = clerkUser.fullName || clerkUser.firstName || email?.split('@')[0] || 'Usuário';

      // Build compat user object
      const compatUser: CompatUser = {
        id: supabaseUid,
        email: email,
        user_metadata: {
          name: name,
          full_name: name,
          avatar_url: clerkUser.imageUrl || null,
        },
      };

      // Build compat session
      const compatSession: CompatSession = {
        access_token: clerkToken,
      };

      setUser(compatUser);
      setSession(compatSession);

      // Update IP once per session
      if (!ipUpdatedRef.current) {
        ipUpdatedRef.current = true;
        setTimeout(() => updateUserIP(supabaseUid), 0);
      }

      setIsLoading(false);
    } catch (err) {
      logger.error('Error resolving Supabase user:', err);
      setIsLoading(false);
      resolvedRef.current = false;
    }
  }, [isSignedIn, clerkUser, getClerkToken]);

  // React to Clerk auth state changes
  useEffect(() => {
    if (!isClerkLoaded) return;

    if (isSignedIn && clerkUser) {
      resolveSupabaseUser();
    } else {
      // Not signed in
      resolvedRef.current = false;
      ipUpdatedRef.current = false;
      setUser(null);
      setSession(null);
      setIsLoading(false);
    }
  }, [isClerkLoaded, isSignedIn, clerkUser, resolveSupabaseUser]);

  // Keep session.access_token fresh
  useEffect(() => {
    if (!isSignedIn || !session) return;

    const interval = setInterval(async () => {
      try {
        const token = await getClerkToken();
        if (token && session) {
          setSession(prev => prev ? { ...prev, access_token: token } : null);
        }
      } catch {
        // Token refresh failed silently
      }
    }, 50_000); // Refresh compat session token every 50s

    return () => clearInterval(interval);
  }, [isSignedIn, session, getClerkToken]);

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
        // resolveSupabaseUser will be triggered by the effect watching isSignedIn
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

      // If already signed in, just redirect to home
      if (isSignedIn) {
        navigate('/');
        return { error: null, data: null };
      }

      // Wait briefly for Clerk to be fully ready
      if (!signIn || !signUp) {
        // Clerk hooks may not be ready yet – wait up to 3s
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      if (!signIn || !signUp) {
        return { error: { message: `Não foi possível iniciar o login com ${providerName}. Recarregue a página e tente novamente.` }, data: null };
      }

      const baseUrl = window.location.origin;

      // Try signUp first to avoid Clerk showing "Create your account" form
      try {
        await signUp.authenticateWithRedirect({
          strategy: strategy as any,
          redirectUrl: `${baseUrl}/sso-callback`,
          redirectUrlComplete: `${baseUrl}/`,
        });
      } catch (signUpError: any) {
        logger.log(`Sign-up redirect failed for ${providerName}, trying sign-in:`, signUpError);
        await signIn.authenticateWithRedirect({
          strategy: strategy as any,
          redirectUrl: `${baseUrl}/sso-callback`,
          redirectUrlComplete: `${baseUrl}/`,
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

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);

      // Call the clerk-signup edge function to create user directly via Clerk Backend API
      const { data, error } = await supabase.functions.invoke('clerk-signup', {
        body: { email, password, name },
      });

      if (error) {
        return { error: { message: error.message || 'Erro no cadastro.' }, data: null };
      }

      if (data?.error) {
        return { error: { message: data.error }, data: null };
      }

      // Now sign in via Clerk to establish session
      if (signIn) {
        const result = await signIn.create({
          identifier: email,
          password,
        });

        if (result.status === 'complete' && result.createdSessionId) {
          await setSignInActive!({ session: result.createdSessionId });
          // resolveSupabaseUser will be triggered automatically
          return { error: null, data: { user_id: data.clerk_user_id } };
        }
      }

      return { error: null, data: { user_id: data.clerk_user_id } };
    } catch (error: any) {
      logger.error("Email signup error:", error);
      const message = error?.message || 'Erro no cadastro.';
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
    resolvedRef.current = false;
    ipUpdatedRef.current = false;
    setUser(null);
    setSession(null);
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
