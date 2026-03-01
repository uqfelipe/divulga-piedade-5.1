import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { Auth0Provider, AppState } from "@auth0/auth0-react";
import { logger } from "@/utils/logger";
import { persistQueryData } from "@/utils/queryPersistence";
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

const AUTH0_DOMAIN = import.meta.env.VITE_AUTH0_DOMAIN;
const AUTH0_CLIENT_ID = import.meta.env.VITE_AUTH0_CLIENT_ID;

// Keep callback on the same origin where login started (prevents state/PKCE mismatch)
// IMPORTANT: no trailing slash — must match exactly what's in Auth0 Allowed Callback URLs
const getAuth0RedirectUri = () => window.location.origin;

// Use cookies for Auth0 transactions in production to survive tab/redirect issues
const isProductionDomain = window.location.hostname.endsWith('divulgacaratinga.com');
const auth0CookieConfig = isProductionDomain
  ? { useCookiesForTransactions: true, cookieDomain: '.divulgacaratinga.com' }
  : {};

// Componente interno que usa o hook consolidado de realtime
const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useConsolidatedRealtime();
  return <>{children}</>;
};


// Create a client for React Query with cache limits
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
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

// Persist key queries to localStorage for instant reload
const PERSIST_KEYS = ['home-businesses', 'news', 'sell-items', 'drivers'];
queryClient.getQueryCache().subscribe(({ query }) => {
  if (query?.state?.data && PERSIST_KEYS.some(k => query.queryKey[0] === k)) {
    persistQueryData(String(query.queryKey[0]), query.state.data);
  }
});

/**
 * Main App component that sets up the providers and routing
 */
const App = () => {
  const onRedirectCallback = (appState?: AppState) => {
    // Clean up URL after Auth0 callback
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
        <QueryClientProvider client={queryClient}>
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
        </QueryClientProvider>
      </Auth0Provider>
    </ErrorBoundary>
  );
};

export default App;
