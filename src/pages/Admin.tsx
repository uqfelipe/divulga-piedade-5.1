import React from 'react';
import { Navigate } from 'react-router-dom';
import Header from '@/components/Header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUserRole } from '@/hooks/useUserRole';
import LoadingScreen from '@/components/common/LoadingScreen';
import AdminDashboard from '@/components/admin/AdminDashboard';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminDrivers from '@/components/admin/AdminDrivers';
import AdminSellItems from '@/components/admin/AdminSellItems';
import AdminNews from '@/components/admin/AdminNews';
import AdminBusinesses from '@/components/admin/AdminBusinesses';
import AdminSettings from '@/components/admin/AdminSettings';
import AdminAdvertisements from '@/components/admin/AdminAdvertisements';
import AdminPushNotifications from '@/components/admin/AdminPushNotifications';
import { LayoutDashboard, Users, Car, ShoppingBag, Newspaper, Store, Settings, Megaphone, Bell } from 'lucide-react';

const Admin: React.FC = () => {
  const { isAdmin, isLoading } = useUserRole();

  if (isLoading) return <LoadingScreen />;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-background">
      <Header title="Painel Admin" showBackButton centerTitle />
      <div className="container mx-auto px-4 py-4 pb-24">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="w-full flex overflow-x-auto gap-1 h-auto flex-wrap bg-muted/50 p-1">
            <TabsTrigger value="dashboard" className="flex items-center gap-1.5 text-xs">
              <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-1.5 text-xs">
              <Users className="h-3.5 w-3.5" /> Usuários
            </TabsTrigger>
            <TabsTrigger value="drivers" className="flex items-center gap-1.5 text-xs">
              <Car className="h-3.5 w-3.5" /> Motoristas
            </TabsTrigger>
            <TabsTrigger value="sellitems" className="flex items-center gap-1.5 text-xs">
              <ShoppingBag className="h-3.5 w-3.5" /> Anúncios
            </TabsTrigger>
            <TabsTrigger value="news" className="flex items-center gap-1.5 text-xs">
              <Newspaper className="h-3.5 w-3.5" /> Notícias
            </TabsTrigger>
            <TabsTrigger value="businesses" className="flex items-center gap-1.5 text-xs">
              <Store className="h-3.5 w-3.5" /> Comércios
            </TabsTrigger>
            <TabsTrigger value="promotions" className="flex items-center gap-1.5 text-xs">
              <Megaphone className="h-3.5 w-3.5" /> Promoções
            </TabsTrigger>
            <TabsTrigger value="push" className="flex items-center gap-1.5 text-xs">
              <Bell className="h-3.5 w-3.5" /> Push
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-1.5 text-xs">
              <Settings className="h-3.5 w-3.5" /> Config
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard"><AdminDashboard /></TabsContent>
          <TabsContent value="users"><AdminUsers /></TabsContent>
          <TabsContent value="drivers"><AdminDrivers /></TabsContent>
          <TabsContent value="sellitems"><AdminSellItems /></TabsContent>
          <TabsContent value="news"><AdminNews /></TabsContent>
          <TabsContent value="businesses"><AdminBusinesses /></TabsContent>
          <TabsContent value="promotions"><AdminAdvertisements /></TabsContent>
          <TabsContent value="push"><AdminPushNotifications /></TabsContent>
          <TabsContent value="settings"><AdminSettings /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
