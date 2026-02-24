import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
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
  signOut: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const bridgeInProgressRef = useRef(false);

  // Use sessionStorage keyed by Auth0 sub to persist bridge-called flag
  const getBridgeKey = (sub?: string) => `auth_bridge_ok_${sub || 'unknown'}`;
  const isBridgeCalled = (sub?: string) => sessionStorage.getItem(getBridgeKey(sub)) === 'true';
  const setBridgeCalled = (sub?: string, value?: boolean) => {
    const key = getBridgeKey(sub);
    if (value) {
      sessionStorage.setItem(key, 'true');
    } else {
      sessionStorage.removeItem(key);
    }
  };

  // Auth0 hooks
  const {
    isAuthenticated,
    isLoading: isAuth0Loading,
    user: auth0User,
    loginWithRedirect,
    logout: auth0Logout,
    getIdTokenClaims,
    error: auth0Error,
  } = useAuth0();

  // Log Auth0 errors so user can see what's happening
  useEffect(() => {
    if (auth0Error) {
      logger.error('Auth0 error:', auth0Error);
      console.error('Auth0 authentication error:', auth0Error.message);
      setIsLoading(false);
    }
  }, [auth0Error]);

  // getAccessToken now returns the Supabase session token
  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  }, []);

  // Listen to Supabase auth state changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          const supaUser = session.user;
          setUser({
            id: supaUser.id,
            email: supaUser.email ?? null,
            name: supaUser.user_metadata?.name ?? supaUser.user_metadata?.full_name ?? null,
            avatarUrl: supaUser.user_metadata?.avatar_url ?? null,
          });
        } else if (!isAuthenticated) {
          // Only clear user if Auth0 also says not authenticated
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [isAuthenticated]);

  // When Auth0 authenticates, call the bridge to get a Supabase session
  useEffect(() => {
    if (isAuth0Loading) return;

    if (isAuthenticated && auth0User && !isBridgeCalled(auth0User.sub)) {

      const callBridge = async () => {
        // Mutex: prevent concurrent bridge calls
        if (bridgeInProgressRef.current) return;
        bridgeInProgressRef.current = true;

        try {
          // Check for existing Supabase session first
          const { data: existingSession } = await supabase.auth.getSession();
          if (existingSession?.session) {
            const supaUser = existingSession.session.user;
            setUser({
              id: supaUser.id,
              email: supaUser.email ?? null,
              name: supaUser.user_metadata?.name ?? supaUser.user_metadata?.full_name ?? null,
              avatarUrl: supaUser.user_metadata?.avatar_url ?? null,
            });
            setBridgeCalled(auth0User.sub, true);
            setIsLoading(false);
            return;
          }

          const claims = await getIdTokenClaims();
          if (!claims?.__raw) {
            logger.error('No ID token available');
            setIsLoading(false);
            return;
          }
          const auth0Token = claims.__raw;

          const { data, error } = await supabase.functions.invoke('auth0-bridge', {
            body: { auth0Token },
          });

          if (error || !data?.access_token) {
            logger.error('auth0-bridge error:', error || data?.error);
            setIsLoading(false);
            return;
          }

          // Set the Supabase session with the tokens from the bridge
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token,
          });

          if (sessionError) {
            logger.error('setSession error:', sessionError);
            setIsLoading(false);
            return;
          }

          // Mark bridge as successful ONLY after setSession succeeds
          setBridgeCalled(auth0User.sub, true);

          // Set user immediately from bridge response
          if (data.user) {
            setUser({
              id: data.user.id,
              email: data.user.email ?? null,
              name: data.user.name ?? auth0User.name ?? null,
              avatarUrl: data.user.avatar_url ?? auth0User.picture ?? null,
            });
          }

          // Update IP with the Supabase UUID
          updateUserIP(data.user.id);
          setIsLoading(false);
        } catch (err) {
          logger.error('Bridge call failed:', err);
          setIsLoading(false);
        } finally {
          bridgeInProgressRef.current = false;
        }
      };

      callBridge();
    } else if (isAuthenticated && auth0User && isBridgeCalled(auth0User.sub)) {
      // Bridge already succeeded — just restore Supabase session
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          const supaUser = data.session.user;
          setUser({
            id: supaUser.id,
            email: supaUser.email ?? null,
            name: supaUser.user_metadata?.name ?? supaUser.user_metadata?.full_name ?? null,
            avatarUrl: supaUser.user_metadata?.avatar_url ?? null,
          });
        }
        setIsLoading(false);
      });
    } else if (!isAuth0Loading && !isAuthenticated) {
      // Check if there's an existing Supabase session
      supabase.auth.getSession().then(({ data }) => {
        if (!data.session) {
          setUser(null);
        }
        setIsLoading(false);
      });
    }
  }, [isAuthenticated, isAuth0Loading, auth0User, getIdTokenClaims]);

  // bridgeCalledRef is only reset in handleSignOut to prevent premature resets

  const signInWithEmailPassword = async (_email: string, _password: string) => {
    try {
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
        authorizationParams: { connection },
      });
      return { error: null, data: null };
    } catch (error: any) {
      logger.error(`OAuth sign-in error (${connection}):`, error);
      return { error: { message: error?.message || 'Erro na autenticação.' }, data: null };
    }
  };

  const signInWithGoogle = () => signInWithOAuth('google-oauth2');
  const signInWithApple = () => signInWithOAuth('apple');



  const handleSignOut = async () => {
    setIsLoading(true);
    // Clear all bridge flags from sessionStorage
    Object.keys(sessionStorage).forEach(key => {
      if (key.startsWith('auth_bridge_ok_')) sessionStorage.removeItem(key);
    });

    await cleanLogout({
      clearCart: true,
      clearAllCaches: false,
    });

    // Sign out from Supabase first
    await supabase.auth.signOut();

    // Then sign out from Auth0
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
