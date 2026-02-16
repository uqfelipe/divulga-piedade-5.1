import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useMaintenance } from '../contexts/MaintenanceContext';
import LoadingScreen from '../components/common/LoadingScreen';
import AnimatedPage from '../components/AnimatedPage';

// Import non-lazy loaded components
import NotFound from '../pages/NotFound';

// Lazy loaded components
const Home = lazy(() => import('../pages/Index'));
const Login = lazy(() => import('../pages/Login'));
const Profile = lazy(() => import('../pages/Profile'));
const EditProfile = lazy(() => import('../pages/EditProfile'));
const AllBusinesses = lazy(() => import('../pages/AllBusinesses'));
const AllServices = lazy(() => import('../pages/AllServices'));
const BusinessProfile = lazy(() => import('../pages/BusinessProfile'));
const ProductDetail = lazy(() => import('../pages/ProductDetail'));
const SellItems = lazy(() => import('../pages/SellItems'));
const CreateSellItem = lazy(() => import('../pages/CreateSellItem'));
const MySellItems = lazy(() => import('../pages/MySellItems'));
const Posts = lazy(() => import('../pages/Posts'));
const CreatePost = lazy(() => import('../pages/CreatePost'));
const EditPost = lazy(() => import('../pages/EditPost'));
const MyPosts = lazy(() => import('../pages/MyPosts'));
const EditSellItem = lazy(() => import('../pages/EditSellItem'));
const Favorites = lazy(() => import('../pages/Favorites/index'));
const Notifications = lazy(() => import('../pages/Notifications'));
const AllUsers = lazy(() => import('../pages/AllUsers'));
const UserProfile = lazy(() => import('../pages/UserProfile'));
const UserProfileByUsername = lazy(() => import('../pages/UserProfileByUsername'));
const AllDrivers = lazy(() => import('../pages/AllDrivers'));
const DriverProfile = lazy(() => import('../pages/DriverProfile'));
const News = lazy(() => import('../pages/News'));
const NewsDetail = lazy(() => import('../pages/NewsDetail'));
const CreateNews = lazy(() => import('../pages/CreateNews'));
const EditNews = lazy(() => import('../pages/EditNews'));
const StickHeroGame = lazy(() => import('../pages/StickHeroGame'));
const GameRanking = lazy(() => import('../pages/GameRanking'));


const BusinessRedirect = lazy(() => import('../pages/BusinessRedirect'));
const CompleteProfile = lazy(() => import('../pages/CompleteProfile'));
const CompleteSellProfile = lazy(() => import('../pages/CompleteSellProfile'));

const Essencial = lazy(() => import('../pages/Essencial'));
const BusSchedules = lazy(() => import('../pages/BusSchedules'));
const Maintenance = lazy(() => import('../pages/Maintenance'));
const PrivacyPolicy = lazy(() => import('../pages/PrivacyPolicy'));
const TermsOfUse = lazy(() => import('../pages/TermsOfUse'));
const ForgotPassword = lazy(() => import('../pages/ForgotPassword'));
const Install = lazy(() => import('../pages/Install'));

// Protected route wrapper with proper suspense handling
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

export default function Router() {
  const location = useLocation();
  const { isUnderMaintenance, canBypass } = useMaintenance();
  
  // Removed blocking loading - render immediately

  // Redirect to maintenance page if under maintenance and user can't bypass
  const shouldShowMaintenance = isUnderMaintenance && !canBypass && location.pathname !== '/manutencao';
  
  if (shouldShowMaintenance) {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <Maintenance />
      </Suspense>
    );
  }
  
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route 
          path="/manutencao" 
          element={
            <Suspense fallback={<LoadingScreen />}>
              <Maintenance />
            </Suspense>
          } 
        />
      <Route 
        path="/" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AnimatedPage>
              <Home />
            </AnimatedPage>
          </Suspense>
        } 
      />
      <Route 
        path="/login" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <Login />
          </Suspense>
        } 
      />
      <Route 
        path="/esqueceu-senha" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <ForgotPassword />
          </Suspense>
        } 
      />
      <Route 
        path="/profile" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <Profile />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/edit-profile" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <EditProfile />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route path="/profile/edit" element={<Navigate to="/edit-profile" replace />} />
      <Route 
        path="/create-sell-item" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <CreateSellItem />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/sell-items/:id/edit" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <EditSellItem />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/my-sell-items"
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <MySellItems />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/create-post" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <CreatePost />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/posts/:id/edit" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <EditPost />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/my-posts"
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <MyPosts />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/favorites" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <AnimatedPage>
                <Favorites />
              </AnimatedPage>
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/notifications" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <Notifications />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/businesses" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AnimatedPage>
              <AllBusinesses />
            </AnimatedPage>
          </Suspense>
        } 
      />
      <Route 
        path="/c/:id" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <BusinessProfile />
          </Suspense>
        } 
      />
      <Route 
        path="/c/:businessId/produto/:productId" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <ProductDetail />
          </Suspense>
        } 
      />
      {/* Redirecionamento de rota antiga para compatibilidade */}
      <Route 
        path="/business/:id" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <BusinessRedirect />
          </Suspense>
        } 
      />
      <Route
        path="/services" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AllServices />
          </Suspense>
        } 
      />
      <Route 
        path="/posts" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AnimatedPage>
              <Posts />
            </AnimatedPage>
          </Suspense>
        } 
      />
      <Route 
        path="/users" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AllUsers />
          </Suspense>
        } 
      />
      <Route 
        path="/user/:userId" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <UserProfile />
          </Suspense>
        } 
      />
      <Route 
        path="/u/:username" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <UserProfileByUsername />
          </Suspense>
        } 
      />
      <Route
        path="/sell-items" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AnimatedPage>
              <SellItems />
            </AnimatedPage>
          </Suspense>
        } 
      />
      <Route 
        path="/drivers/:filter"
        element={
          <Suspense fallback={<LoadingScreen />}>
            <AllDrivers />
          </Suspense>
        }
      />
      <Route
        path="/drivers"
        element={<Navigate to="/drivers/all" replace />}
      />
      <Route 
        path="/driver/:driverId"
        element={
          <Suspense fallback={<LoadingScreen />}>
            <DriverProfile />
          </Suspense>
        }
      />
      <Route
        path="/news" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <News />
          </Suspense>
        } 
      />
      <Route 
        path="/n/:id" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <NewsDetail />
          </Suspense>
        } 
      />
      <Route 
        path="/create-news" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <CreateNews />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/edit-news/:id" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <EditNews />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/game/stick-hero" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <StickHeroGame />
          </Suspense>
        } 
      />
      <Route 
        path="/game/ranking" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <GameRanking />
          </Suspense>
        } 
      />
      <Route 
        path="/complete-profile" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <CompleteProfile />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/complete-sell-profile" 
        element={
          <ProtectedRoute>
            <Suspense fallback={<LoadingScreen />}>
              <CompleteSellProfile />
            </Suspense>
          </ProtectedRoute>
        } 
      />
      {/* Redirect /contatos to /essencial for backward compatibility */}
      <Route 
        path="/contatos" 
        element={<Navigate to="/essencial" replace />}
      />
      <Route 
        path="/essencial" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <Essencial />
          </Suspense>
        } 
      />
      <Route 
        path="/horarios-onibus" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <BusSchedules />
          </Suspense>
        } 
      />
      <Route 
        path="/politica-privacidade" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <PrivacyPolicy />
          </Suspense>
        } 
      />
      <Route 
        path="/termos-uso" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <TermsOfUse />
          </Suspense>
        } 
      />
      <Route 
        path="/install" 
        element={
          <Suspense fallback={<LoadingScreen />}>
            <Install />
          </Suspense>
        } 
      />
      <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}