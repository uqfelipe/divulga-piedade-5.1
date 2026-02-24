import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { ClerkProvider } from "@clerk/clerk-react";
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
import { useConsolidatedRealtime } from "./hooks/realtime";

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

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

/**
 * Main App component that sets up the providers and routing
 */
const App = () => {
  return (
    <ErrorBoundary>
      <ClerkProvider
        publishableKey={CLERK_PUBLISHABLE_KEY}
        signInUrl="/login"
        signUpUrl="/cadastro"
        signInForceRedirectUrl="/"
        signUpForceRedirectUrl="/"
        appearance={{
          layout: { shimmer: false },
          elements: {
            rootBox: { display: 'none' },
            card: { display: 'none' },
            modalBackdrop: { display: 'none' },
            modalContent: { display: 'none' },
            formButtonPrimary: { display: 'none' },
            formFieldInput: { display: 'none' },
            footerAction: { display: 'none' },
            headerTitle: { display: 'none' },
            headerSubtitle: { display: 'none' },
            socialButtonsBlockButton: { display: 'none' },
            socialButtonsProviderIcon: { display: 'none' },
            dividerRow: { display: 'none' },
            main: { display: 'none' },
          },
        }}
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
      </ClerkProvider>
    </ErrorBoundary>
  );
};

export default App;
