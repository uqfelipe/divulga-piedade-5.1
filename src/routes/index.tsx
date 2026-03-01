import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useMaintenance } from '../contexts/MaintenanceContext';
import { useBanCheck } from '@/hooks/useBanCheck';
import LoadingScreen from '../components/common/LoadingScreen';
import AnimatedPage from '../components/AnimatedPage';

// Import non-lazy loaded components
import NotFound from '../pages/NotFound';

function LazyLoadFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background text-foreground gap-4">
      <p className="text-lg font-medium">Erro ao carregar a página</p>
      <p className="text-sm text-muted-foreground">Verifique sua conexão e tente novamente.</p>
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
      >
        Tentar novamente
      </button>
    </div>
  );
}

function lazyWithRetry(importFn: () => Promise<any>, retries = 4) {
  return lazy(() => {
    return new Promise<{ default: React.ComponentType<any> }>((resolve) => {
      const attempt = (retriesLeft: number) => {
        importFn()
          .then(resolve)
          .catch((error: Error) => {
            if (retriesLeft <= 0) {
              console.warn('Lazy load failed after retries:', error);
              resolve({ default: LazyLoadFallback });
              return;
            }
            setTimeout(() => attempt(retriesLeft - 1), 1500);
          });
      };
      attempt(retries);
    });
  });
}

// Lazy loaded components with retry
const Home = lazyWithRetry(() => import('../pages/Index'));
const Login = lazyWithRetry(() => import('../pages/Login'));
const Profile = lazyWithRetry(() => import('../pages/Profile'));

const AllBusinesses = lazyWithRetry(() => import('../pages/AllBusinesses'));
const AllServices = lazyWithRetry(() => import('../pages/AllServices'));
const BusinessProfile = lazyWithRetry(() => import('../pages/BusinessProfile'));
const ProductDetail = lazyWithRetry(() => import('../pages/ProductDetail'));
const SellItems = lazyWithRetry(() => import('../pages/SellItems'));
const CreateSellItem = lazyWithRetry(() => import('../pages/CreateSellItem'));
const MySellItems = lazyWithRetry(() => import('../pages/MySellItems'));
const EditSellItem = lazyWithRetry(() => import('../pages/EditSellItem'));
const Favorites = lazyWithRetry(() => import('../pages/Favorites/index'));
const Notifications = lazyWithRetry(() => import('../pages/Notifications'));
const AllUsers = lazyWithRetry(() => import('../pages/AllUsers'));
const UserProfile = lazyWithRetry(() => import('../pages/UserProfile'));
const UserProfileByUsername = lazyWithRetry(() => import('../pages/UserProfileByUsername'));
const AllDrivers = lazyWithRetry(() => import('../pages/AllDrivers'));
const DriverProfile = lazyWithRetry(() => import('../pages/DriverProfile'));
const DriverEditProfile = lazyWithRetry(() => import('../pages/DriverEditProfile'));
const News = lazyWithRetry(() => import('../pages/News'));
const NewsDetail = lazyWithRetry(() => import('../pages/NewsDetail'));
const CreateNews = lazyWithRetry(() => import('../pages/CreateNews'));
const EditNews = lazyWithRetry(() => import('../pages/EditNews'));
const StickHeroGame = lazyWithRetry(() => import('../pages/StickHeroGame'));
const GameRanking = lazyWithRetry(() => import('../pages/GameRanking'));

const BusinessRedirect = lazyWithRetry(() => import('../pages/BusinessRedirect'));
const CompleteProfile = lazyWithRetry(() => import('../pages/CompleteProfile'));
const CompleteSocialProfile = lazyWithRetry(() => import('../pages/CompleteSocialProfile'));
const CompleteSellProfile = lazyWithRetry(() => import('../pages/CompleteSellProfile'));
const SellItemPayment = lazyWithRetry(() => import('../pages/SellItemPayment'));
const ManageStore = lazyWithRetry(() => import('../pages/ManageStore'));
const ManageStoreProduct = lazyWithRetry(() => import('../pages/ManageStoreProduct'));
const BusinessRenewalPayment = lazyWithRetry(() => import('../pages/BusinessRenewalPayment'));
const VerifiedPayment = lazyWithRetry(() => import('../pages/VerifiedPayment'));
const CreatePromotionAd = lazyWithRetry(() => import('../pages/CreatePromotionAd'));
const PromotionAdPayment = lazyWithRetry(() => import('../pages/PromotionAdPayment'));

const Essencial = lazyWithRetry(() => import('../pages/Essencial'));
const BusSchedules = lazyWithRetry(() => import('../pages/BusSchedules'));
const Maintenance = lazyWithRetry(() => import('../pages/Maintenance'));
const PrivacyPolicy = lazyWithRetry(() => import('../pages/PrivacyPolicy'));
const TermsOfUse = lazyWithRetry(() => import('../pages/TermsOfUse'));
const Install = lazyWithRetry(() => import('../pages/Install'));
const Admin = lazyWithRetry(() => import('../pages/Admin'));
const AdminDriverForm = lazyWithRetry(() => import('../pages/AdminDriverForm'));
const Banned = lazyWithRetry(() => import('../pages/Banned'));
const ResetPassword = lazyWithRetry(() => import('../pages/ResetPassword'));
const About = lazyWithRetry(() => import('../pages/About'));

// Protected route wrapper - redirects to login page for Auth0
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`} replace />;
  }
  
  return <>{children}</>;
};


export default function Router() {
  const location = useLocation();
  const { isUnderMaintenance, canBypass } = useMaintenance();
  const isBanned = useBanCheck();

  // Detect Auth0 "user is blocked" error from URL params
  const searchParams = new URLSearchParams(location.search);
  const auth0Error = searchParams.get('error');
  const auth0ErrorDesc = searchParams.get('error_description');
  const isAuth0Blocked = auth0Error === 'unauthorized' && auth0ErrorDesc?.toLowerCase().includes('blocked');

  if (isAuth0Blocked) {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <Banned />
      </Suspense>
    );
  }

  const shouldShowMaintenance = isUnderMaintenance && !canBypass && location.pathname !== '/manutencao';
  
  if (shouldShowMaintenance) {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <Maintenance />
      </Suspense>
    );
  }

  // Show banned page for banned users (except on /banido route itself)
  if (isBanned === true && location.pathname !== '/banido') {
    return <Navigate to="/banido" replace />;
  }
  
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/banido" element={<Suspense fallback={<LoadingScreen />}><Banned /></Suspense>} />
        <Route path="/manutencao" element={<Suspense fallback={<LoadingScreen />}><Maintenance /></Suspense>} />
        <Route path="/" element={<Suspense fallback={<LoadingScreen />}><AnimatedPage><Home /></AnimatedPage></Suspense>} />
        <Route path="/login" element={<Suspense fallback={<LoadingScreen />}><Login /></Suspense>} />
        <Route path="/reset-password" element={<Suspense fallback={<LoadingScreen />}><ResetPassword /></Suspense>} />
        <Route path="/profile" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><Profile /></Suspense></ProtectedRoute>} />
        <Route path="/edit-profile" element={<Navigate to="/profile" replace />} />
        <Route path="/profile/edit" element={<Navigate to="/profile" replace />} />
        <Route path="/create-sell-item" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><CreateSellItem /></Suspense></ProtectedRoute>} />
        <Route path="/sell-items/:id/edit" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><EditSellItem /></Suspense></ProtectedRoute>} />
        <Route path="/my-sell-items" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><MySellItems /></Suspense></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><AnimatedPage><Favorites /></AnimatedPage></Suspense></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><Notifications /></Suspense></ProtectedRoute>} />
        <Route path="/businesses" element={<Suspense fallback={<LoadingScreen />}><AnimatedPage><AllBusinesses /></AnimatedPage></Suspense>} />
        <Route path="/c/:id" element={<Suspense fallback={<LoadingScreen />}><BusinessProfile /></Suspense>} />
        <Route path="/c/:businessId/produto/:productId" element={<Suspense fallback={<LoadingScreen />}><ProductDetail /></Suspense>} />
        <Route path="/business/:id" element={<Suspense fallback={<LoadingScreen />}><BusinessRedirect /></Suspense>} />
        <Route path="/services" element={<Suspense fallback={<LoadingScreen />}><AllServices /></Suspense>} />
        <Route path="/users" element={<Suspense fallback={<LoadingScreen />}><AllUsers /></Suspense>} />
        <Route path="/user/:userId" element={<Suspense fallback={<LoadingScreen />}><UserProfile /></Suspense>} />
        <Route path="/u/:username" element={<Suspense fallback={<LoadingScreen />}><UserProfileByUsername /></Suspense>} />
        <Route path="/sell-items" element={<Suspense fallback={<LoadingScreen />}><AnimatedPage><SellItems /></AnimatedPage></Suspense>} />
        <Route path="/drivers/:filter" element={<Suspense fallback={<LoadingScreen />}><AllDrivers /></Suspense>} />
        <Route path="/drivers" element={<Navigate to="/drivers/all" replace />} />
        <Route path="/driver/:driverId" element={<Suspense fallback={<LoadingScreen />}><DriverProfile /></Suspense>} />
        <Route path="/driver/:driverId/edit" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><DriverEditProfile /></Suspense></ProtectedRoute>} />
        <Route path="/news" element={<Suspense fallback={<LoadingScreen />}><News /></Suspense>} />
        <Route path="/n/:id" element={<Suspense fallback={<LoadingScreen />}><NewsDetail /></Suspense>} />
        <Route path="/create-news" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><CreateNews /></Suspense></ProtectedRoute>} />
        <Route path="/edit-news/:id" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><EditNews /></Suspense></ProtectedRoute>} />
        <Route path="/game/stick-hero" element={<Suspense fallback={<LoadingScreen />}><StickHeroGame /></Suspense>} />
        <Route path="/game/ranking" element={<Suspense fallback={<LoadingScreen />}><GameRanking /></Suspense>} />
        <Route path="/complete-profile" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><CompleteProfile /></Suspense></ProtectedRoute>} />
        <Route path="/complete-social-profile" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><CompleteSocialProfile /></Suspense></ProtectedRoute>} />
        <Route path="/complete-sell-profile" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><CompleteSellProfile /></Suspense></ProtectedRoute>} />
        <Route path="/sell-item-payment" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><SellItemPayment /></Suspense></ProtectedRoute>} />
        <Route path="/gerenciar-loja" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><ManageStore /></Suspense></ProtectedRoute>} />
        <Route path="/gerenciar-loja/renovar" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><BusinessRenewalPayment /></Suspense></ProtectedRoute>} />
        <Route path="/gerenciar-loja/produto" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><ManageStoreProduct /></Suspense></ProtectedRoute>} />
        <Route path="/gerenciar-loja/produto/:id" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><ManageStoreProduct /></Suspense></ProtectedRoute>} />
        <Route path="/verificado-pagamento" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><VerifiedPayment /></Suspense></ProtectedRoute>} />
        <Route path="/anunciar-promocao" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><CreatePromotionAd /></Suspense></ProtectedRoute>} />
        <Route path="/anunciar-promocao/pagamento" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><PromotionAdPayment /></Suspense></ProtectedRoute>} />
        <Route path="/contatos" element={<Navigate to="/essencial" replace />} />
        <Route path="/essencial" element={<Suspense fallback={<LoadingScreen />}><Essencial /></Suspense>} />
        <Route path="/horarios-onibus" element={<Suspense fallback={<LoadingScreen />}><BusSchedules /></Suspense>} />
        <Route path="/politica-de-privacidade" element={<Suspense fallback={<LoadingScreen />}><PrivacyPolicy /></Suspense>} />
        <Route path="/politica-privacidade" element={<Navigate to="/politica-de-privacidade" replace />} />
        <Route path="/termos-de-uso" element={<Suspense fallback={<LoadingScreen />}><TermsOfUse /></Suspense>} />
        <Route path="/termos-uso" element={<Navigate to="/termos-de-uso" replace />} />
        <Route path="/install" element={<Suspense fallback={<LoadingScreen />}><Install /></Suspense>} />
        <Route path="/about" element={<Suspense fallback={<LoadingScreen />}><About /></Suspense>} />
        <Route path="/install" element={<Suspense fallback={<LoadingScreen />}><Install /></Suspense>} />
        <Route path="/admin" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><Admin /></Suspense></ProtectedRoute>} />
        <Route path="/admin/drivers/new" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><AdminDriverForm /></Suspense></ProtectedRoute>} />
        <Route path="/admin/drivers/edit/:id" element={<ProtectedRoute><Suspense fallback={<LoadingScreen />}><AdminDriverForm /></Suspense></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}
