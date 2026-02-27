import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { cleanLogout } from '@/utils/cleanLogout';
import { logger } from '@/utils/logger';
import { useAuth0 } from "@auth0/auth0-react";
import { updateUserIP } from '@/utils/userIP';
import { hasCityValue } from '@/utils/cityHelpers';

export interface AppUser {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
}

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  loginMethod: 'email' | 'auth0' | null;
  signUpWithEmail: (email: string, password: string, name: string, avatarUrl?: string, city?: string) => Promise<{
    error: any | null;
    needsVerification: boolean;
  }>;
  signInWithEmail: (email: string, password: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
  resetPassword: (email: string) => Promise<{ error: any | null }>;
  signInWithGoogle: () => Promise<{ error: any | null; data: any | null }>;
  signInWithApple: () => Promise<{ error: any | null; data: any | null }>;
  signOut: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
  // Keep legacy for compatibility
  signInWithEmailPassword: (email: string, password: string) => Promise<{
    error: any | null;
    data: any | null;
  }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOGIN_METHOD_KEY = 'auth_login_method';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loginMethod, setLoginMethodState] = useState<'email' | 'auth0' | null>(
    () => (sessionStorage.getItem(LOGIN_METHOD_KEY) as 'email' | 'auth0' | null)
  );
  const navigate = useNavigate();
  const bridgeInProgressRef = useRef(false);

  const setLoginMethod = (method: 'email' | 'auth0' | null) => {
    setLoginMethodState(method);
    if (method) {
      sessionStorage.setItem(LOGIN_METHOD_KEY, method);
    } else {
      sessionStorage.removeItem(LOGIN_METHOD_KEY);
    }
  };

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

  // Handle Auth0 errors: clean URL and redirect to login with error message
  useEffect(() => {
    if (auth0Error) {
      console.error('[Auth] Auth0 authentication error:', auth0Error.message);
      // Clean sensitive params from URL
      const url = new URL(window.location.href);
      if (url.searchParams.has('code') || url.searchParams.has('state')) {
        url.searchParams.delete('code');
        url.searchParams.delete('state');
        url.searchParams.delete('error');
        url.searchParams.delete('error_description');
        window.history.replaceState({}, document.title, url.pathname + url.search);
      }
      setIsLoading(false);
      navigate('/login?auth_error=' + encodeURIComponent(auth0Error.message || 'Erro ao autenticar'));
    }
  }, [auth0Error, navigate]);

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
          // If we got a session from email/password and loginMethod isn't set yet
          if (!loginMethod && !isAuthenticated) {
            setLoginMethod('email');
          }
        } else if (!isAuthenticated) {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [isAuthenticated, loginMethod]);

  // When Auth0 authenticates, call the bridge to get a Supabase session
  useEffect(() => {
    if (isAuth0Loading) return;

    if (isAuthenticated && auth0User && !isBridgeCalled(auth0User.sub)) {
      const callBridge = async () => {
        if (bridgeInProgressRef.current) return;
        bridgeInProgressRef.current = true;

        try {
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
            setLoginMethod('auth0');

            // Check profile completeness even with existing session
            try {
              const { data: profileCheck } = await supabase
                .from('profiles')
                .select('whatsapp, city, avatar_url')
                .eq('id', supaUser.id)
                .maybeSingle();
              if (!profileCheck || !profileCheck.whatsapp || !hasCityValue(profileCheck.city) || !profileCheck.avatar_url) {
                setIsLoading(false);
                navigate('/complete-social-profile');
                return;
              }
            } catch (e) {
              logger.error('Error checking profile completeness:', e);
            }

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

          const { error: sessionError } = await supabase.auth.setSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token,
          });

          if (sessionError) {
            logger.error('setSession error:', sessionError);
            setIsLoading(false);
            return;
          }

          setBridgeCalled(auth0User.sub, true);
          setLoginMethod('auth0');

          if (data.user) {
            setUser({
              id: data.user.id,
              email: data.user.email ?? null,
              name: data.user.name ?? auth0User.name ?? null,
              avatarUrl: data.user.avatar_url ?? auth0User.picture ?? null,
            });

            // Check if social profile is complete
            updateUserIP(data.user.id);
            try {
              const { data: profileData } = await supabase
                .from('profiles')
                .select('whatsapp, city, avatar_url')
                .eq('id', data.user.id)
                .maybeSingle();

              if (!profileData || !profileData.whatsapp || !hasCityValue(profileData.city) || !profileData.avatar_url) {
                setIsLoading(false);
                navigate('/complete-social-profile');
                return;
              }
            } catch (profileErr) {
              logger.error('Error checking profile completeness:', profileErr);
            }
          }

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
      supabase.auth.getSession().then(async ({ data }) => {
        if (data.session) {
          const supaUser = data.session.user;
          setUser({
            id: supaUser.id,
            email: supaUser.email ?? null,
            name: supaUser.user_metadata?.name ?? supaUser.user_metadata?.full_name ?? null,
            avatarUrl: supaUser.user_metadata?.avatar_url ?? null,
          });
          setLoginMethod('auth0');

          // Check profile completeness on session restore
          try {
            const { data: profileCheck } = await supabase
              .from('profiles')
              .select('whatsapp, city, avatar_url')
              .eq('id', supaUser.id)
              .maybeSingle();
            if (!profileCheck || !profileCheck.whatsapp || !hasCityValue(profileCheck.city) || !profileCheck.avatar_url) {
              setIsLoading(false);
              navigate('/complete-social-profile');
              return;
            }
          } catch (e) {
            logger.error('Error checking profile completeness:', e);
          }
        } else {
          // Bridge was called but Supabase session is gone — clear flag and retry
          console.warn('[Auth] Bridge was called but no Supabase session found, retrying bridge...');
          setBridgeCalled(auth0User.sub, false);
          // Will re-trigger on next render cycle since isBridgeCalled is now false
        }
        setIsLoading(false);
      });
    } else if (!isAuth0Loading && !isAuthenticated) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          // User has a Supabase session but no Auth0 session = email login
          const supaUser = data.session.user;
          setUser({
            id: supaUser.id,
            email: supaUser.email ?? null,
            name: supaUser.user_metadata?.name ?? supaUser.user_metadata?.full_name ?? null,
            avatarUrl: supaUser.user_metadata?.avatar_url ?? null,
          });
          if (!loginMethod) setLoginMethod('email');
        } else {
          setUser(null);
        }
        setIsLoading(false);
      });
    }
  }, [isAuthenticated, isAuth0Loading, auth0User, getIdTokenClaims]);

  // Defensive timeout: if code/state params linger in URL for 8s without auth, clean up and redirect
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('code') || !url.searchParams.has('state')) return;

    const timeout = setTimeout(() => {
      if (!user && !isAuth0Loading) {
        console.error('[Auth] Callback timeout: code/state still in URL after 8s, redirecting to login');
        url.searchParams.delete('code');
        url.searchParams.delete('state');
        url.searchParams.delete('error');
        url.searchParams.delete('error_description');
        window.history.replaceState({}, document.title, '/login?auth_error=' + encodeURIComponent('Tempo esgotado ao processar login social. Tente novamente.'));
        navigate('/login?auth_error=' + encodeURIComponent('Tempo esgotado ao processar login social. Tente novamente.'));
      }
    }, 8000);

    return () => clearTimeout(timeout);
  }, [user, isAuth0Loading, navigate]);


  const signUpWithEmail = async (email: string, password: string, name: string, avatarUrl?: string, city?: string) => {
    try {
      const metadata: Record<string, string> = {
        name,
        full_name: name,
        sign_up_method: 'email',
      };
      if (avatarUrl) {
        metadata.avatar_url = avatarUrl;
      }
      if (city) {
        metadata.city = city;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: metadata,
        },
      });

      if (error) return { error, needsVerification: false };

      // Check if email confirmation is needed
      const needsVerification = !data.session;
      return { error: null, needsVerification };
    } catch (error: any) {
      logger.error("Email sign-up error:", error);
      return { error: { message: error?.message || 'Erro ao criar conta.' }, needsVerification: false };
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { error, data: null };

      setLoginMethod('email');
      if (data.user) {
        updateUserIP(data.user.id);
      }
      return { error: null, data };
    } catch (error: any) {
      logger.error("Email sign-in error:", error);
      return { error: { message: error?.message || 'Erro na autenticação.' }, data: null };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      return { error };
    } catch (error: any) {
      return { error: { message: error?.message || 'Erro ao enviar e-mail.' } };
    }
  };

  // --- Social login methods (Auth0) ---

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
    const currentMethod = loginMethod;

    // Clear all bridge flags from sessionStorage
    Object.keys(sessionStorage).forEach(key => {
      if (key.startsWith('auth_bridge_ok_')) sessionStorage.removeItem(key);
    });
    setLoginMethod(null);

    await cleanLogout({
      clearCart: true,
      clearAllCaches: false,
    });

    // Sign out from Supabase
    await supabase.auth.signOut();

    // Only sign out from Auth0 if user logged in via Auth0
    if (currentMethod === 'auth0') {
      auth0Logout({
        logoutParams: {
          returnTo: window.location.origin,
        },
      });
    } else {
      setUser(null);
      setIsLoading(false);
      navigate('/login');
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    loginMethod,
    signUpWithEmail,
    signInWithEmail,
    resetPassword,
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
