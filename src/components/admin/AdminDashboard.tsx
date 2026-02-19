import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Users, ShoppingBag, Car, Newspaper, Store } from 'lucide-react';

interface Stats {
  users: number;
  sellItems: number;
  drivers: number;
  news: number;
  businesses: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({ users: 0, sellItems: 0, drivers: 0, news: 0, businesses: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [usersRes, sellRes, driversRes, newsRes, bizRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('sell_items').select('id', { count: 'exact', head: true }),
        supabase.from('drivers').select('id', { count: 'exact', head: true }),
        supabase.from('news').select('id', { count: 'exact', head: true }),
        supabase.from('business_profiles').select('business_id', { count: 'exact', head: true }),
      ]);
      setStats({
        users: usersRes.count || 0,
        sellItems: sellRes.count || 0,
        drivers: driversRes.count || 0,
        news: newsRes.count || 0,
        businesses: bizRes.count || 0,
      });
      setLoading(false);
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Usuários', value: stats.users, icon: Users, color: 'text-blue-500' },
    { label: 'Anúncios', value: stats.sellItems, icon: ShoppingBag, color: 'text-green-500' },
    { label: 'Motoristas', value: stats.drivers, icon: Car, color: 'text-yellow-500' },
    { label: 'Notícias', value: stats.news, icon: Newspaper, color: 'text-purple-500' },
    { label: 'Comércios', value: stats.businesses, icon: Store, color: 'text-orange-500' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-4">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <Card key={label}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
            <Icon className={`h-4 w-4 ${color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? '...' : value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default AdminDashboard;
