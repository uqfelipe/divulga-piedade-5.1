import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { BrowserRouter } from "react-router-dom";
import { Auth0Provider, AppState } from "@auth0/auth0-react";
import { logger } from "@/utils/logger";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider } from "./contexts/AuthContext";
import { FavoritesProvider } from "./contexts/FavoritesContext";
import { CartProvider } from "./contexts/CartContext";
import { NavigationProvider } from "./contexts/NavigationContext";
import { MaintenanceProvider } from "./contexts/MaintenanceContext";
import AppRoutes from "./routes";
import ErrorBoundary from "./components/ErrorBoundary";
import { OfflineIndicator } from "./components/common/OfflineIndicator";
import { InstallPrompt } from "./components/pwa/InstallPrompt";
import { useConsolidatedRealtime } from "./hooks/realtime/useConsolidatedRealtime";
import { useBackgroundSync } from "./hooks/useBackgroundSync";

const AUTH0_DOMAIN = import.meta.env.VITE_AUTH0_DOMAIN;
const AUTH0_CLIENT_ID = import.meta.env.VITE_AUTH0_CLIENT_ID;

const getAuth0RedirectUri = () => window.location.origin;

const isProductionDomain = window.location.hostname.endsWith('divulgacaratinga.com');
const auth0CookieConfig = isProductionDomain
  ? { useCookiesForTransactions: true, cookieDomain: '.divulgacaratinga.com' }
  : {};

// Versão do cache — incrementar em deploys grandes para limpar cache persistido
const CACHE_VERSION = 'v1';

// Componente interno que usa hooks de realtime e background sync
const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useConsolidatedRealtime();
  useBackgroundSync();
  return <>{children}</>;
};

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000, // 24h para persistência
      refetchOnWindowFocus: false,
    },
  },
});

// Persistir cache no localStorage para carregamento instantâneo no refresh
const persister = createSyncStoragePersister({
  storage: window.localStorage,
  key: 'divulga-query-cache',
  throttleTime: 2000, // Throttle writes para performance
  serialize: (data) => {
    try {
      return JSON.stringify(data);
    } catch {
      return '';
    }
  },
  deserialize: (data) => {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  },
});

// Limit cache size to 10MB
const MAX_CACHE_SIZE = 10 * 1024 * 1024;
let lastCacheCheck = 0;

const checkCacheSize = () => {
  const now = Date.now();
  if (now - lastCacheCheck < 60000) return;
  lastCacheCheck = now;

  const cache = queryClient.getQueryCache();
  const queries = cache.getAll();

  const estimatedSize = JSON.stringify(queries.map(q => q.state.data)).length;

  if (estimatedSize > MAX_CACHE_SIZE) {
    const sortedQueries = queries.sort((a, b) =>
      (a.state.dataUpdatedAt || 0) - (b.state.dataUpdatedAt || 0)
    );

    const toRemove = Math.ceil(sortedQueries.length * 0.2);
    sortedQueries.slice(0, toRemove).forEach(query => {
      queryClient.removeQueries({ queryKey: query.queryKey });
    });
  }
};

queryClient.getQueryCache().subscribe(() => checkCacheSize());

const App = () => {
  const onRedirectCallback = (appState?: AppState) => {
    window.history.replaceState({}, document.title, appState?.returnTo || window.location.pathname);
  };

  return (
    <ErrorBoundary>
      <Auth0Provider
        domain={AUTH0_DOMAIN}
        clientId={AUTH0_CLIENT_ID}
        authorizationParams={{
          redirect_uri: getAuth0RedirectUri(),
        }}
        cacheLocation="localstorage"
        useRefreshTokens={true}
        onRedirectCallback={onRedirectCallback}
        {...auth0CookieConfig}
      >
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{
            persister,
            maxAge: 24 * 60 * 60 * 1000, // 24h
            buster: CACHE_VERSION,
            dehydrateOptions: {
              shouldDehydrateQuery: (query) => {
                // Não persistir queries sensíveis ou de autenticação
                const key = query.queryKey;
                if (!key || !Array.isArray(key)) return true;
                const first = String(key[0] ?? '');
                const sensitive = ['auth', 'session', 'user-role', 'ban-check'];
                return !sensitive.some(s => first.includes(s));
              },
            },
          }}
        >
          <ThemeProvider defaultTheme="light" storageKey="divulga-theme">
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <NavigationProvider>
                <BrowserRouter>
                  <AuthProvider>
                    <MaintenanceProvider>
                      <FavoritesProvider>
                        <CartProvider>
                          <RealtimeProvider>
                            <AppRoutes />
                            <OfflineIndicator />
                            <InstallPrompt />
                          </RealtimeProvider>
                        </CartProvider>
                      </FavoritesProvider>
                    </MaintenanceProvider>
                  </AuthProvider>
                </BrowserRouter>
              </NavigationProvider>
            </TooltipProvider>
          </ThemeProvider>
        </PersistQueryClientProvider>
      </Auth0Provider>
    </ErrorBoundary>
  );
};

export default App;
