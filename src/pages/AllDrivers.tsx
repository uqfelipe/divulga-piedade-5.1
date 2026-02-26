
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import DriverCard from '../components/DriverCard';
import VehicleFilterDropdown from '../components/drivers/VehicleFilterDropdown';
import { VehicleFilter } from '../components/home/DriversSection';
import { supabase } from '@/integrations/supabase/client';
import { Json } from '@/integrations/supabase/types';
import { useSEO } from '@/hooks/useSEO';
import { logger } from '@/utils/logger';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

interface DbDriver {
  id: number;
  name: string;
  vehicle_type: string;
  vehicle_plate: string | null;
  vehicle_brand?: string | null;
  vehicle_model?: string | null;
  vehicle_color: string | null;
  rating: number;
  avatar_url?: string | null;
  phone: string | null;
  whatsapp?: string | null;
  working_hours?: Json | null;
  vehicle_photo?: string | null;
  expirado?: string | null;
  available?: boolean;
}

const AllDrivers: React.FC = () => {
  const { filter = 'all' } = useParams<{ filter: VehicleFilter }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const cityCtx = useUserCityContext();
  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>(filter as VehicleFilter);
  const [searchTerm, setSearchTerm] = useState('');
  const [drivers, setDrivers] = useState<DbDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<number[]>([]);

  // Fetch pinned drivers from database
  useEffect(() => {
    if (!user) {
      setPinnedIds([]);
      return;
    }
    const fetchPins = async () => {
      const { data } = await supabase
        .from('pinned_drivers')
        .select('driver_id')
        .eq('user_id', user.id);
      if (data) {
        setPinnedIds(data.map(d => d.driver_id));
      }
    };
    fetchPins();
  }, [user]);

  const togglePin = useCallback(async (driverId: number | string) => {
    if (!user) {
      toast.error('Faça login para fixar motoristas');
      return;
    }
    const id = Number(driverId);
    const isPinned = pinnedIds.includes(id);

    if (isPinned) {
      setPinnedIds(prev => prev.filter(p => p !== id));
      await supabase
        .from('pinned_drivers')
        .delete()
        .eq('user_id', user.id)
        .eq('driver_id', id);
    } else {
      setPinnedIds(prev => [...prev, id]);
      await supabase
        .from('pinned_drivers')
        .insert({ user_id: user.id, driver_id: id });
    }
  }, [user, pinnedIds]);

  useSEO({
    title: 'Motoristas e Entregadores',
    description: 'Encontre motoristas e entregadores em Piedade de Caratinga, Minas Gerais. Serviço de transporte e entregas rápidas.',
    keywords: 'motoristas piedade de caratinga, entregadores, motoboys, transporte, entregas, caratinga, minas gerais, divulga caratinga',
    url: '/all-drivers',
  });
  
  useEffect(() => {
    if (filter) {
      setVehicleFilter(filter as VehicleFilter);
    }
  }, [filter]);
  
  useEffect(() => {
    async function fetchDrivers() {
      try {
        setLoading(true);
        
        let query = supabase
          .from('drivers_public')
          .select('*')
          .order('available', { ascending: false, nullsFirst: false })
          .order('rating', { ascending: false });
        
        if (vehicleFilter !== 'all') {
          query = query.eq('vehicle_type', vehicleFilter);
        }
        
        const { data, error } = await query;
        
        if (error) {
          throw error;
        }
        
        // Type cast and filter by city
        const typedData = data as unknown as (DbDriver & { city?: unknown })[];
        const cityFiltered = (typedData || []).filter(d =>
          shouldShowByCity(d.city, cityCtx.userCities, cityCtx.userId, cityCtx.isAdminOrMod)
        );
        setDrivers(cityFiltered);
      } catch (err) {
        logger.error('Error fetching drivers:', err);
        setError('Falha ao carregar os motoristas');
      } finally {
        setLoading(false);
      }
    }
    
    fetchDrivers();
  }, [vehicleFilter, cityCtx.userCities, cityCtx.isAdminOrMod]);
  
  const handleFilterChange = (newFilter: VehicleFilter) => {
    setVehicleFilter(newFilter);
    navigate(`/drivers/${newFilter}`);
  };
  
  const filteredDrivers = drivers.filter(driver => {
    const searchLower = searchTerm.toLowerCase();
    return (
      driver.name.toLowerCase().includes(searchLower) ||
      (driver.vehicle_plate && driver.vehicle_plate.toLowerCase().includes(searchLower)) ||
      (driver.vehicle_color && driver.vehicle_color.toLowerCase().includes(searchLower)) ||
      (driver.vehicle_brand && driver.vehicle_brand.toLowerCase().includes(searchLower)) ||
      (driver.vehicle_model && driver.vehicle_model.toLowerCase().includes(searchLower))
    );
  });

  // Sort: pinned first, then available, then by rating
  const sortedDrivers = [...filteredDrivers].sort((a, b) => {
    const aPinned = pinnedIds.includes(a.id) ? 1 : 0;
    const bPinned = pinnedIds.includes(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;
    return 0; // keep existing order for non-pinned
  });
  
  return (
    <div className="min-h-screen pb-20">
      <Header title="Motoristas" centerTitle showBackButton />
      <div className="max-w-lg mx-auto px-4 pt-4">
        <div className="mb-4 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar motoristas..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Motoristas</h2>
          <VehicleFilterDropdown 
            currentFilter={vehicleFilter} 
            onFilterChange={handleFilterChange} 
          />
        </div>
        
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-muted rounded-xl p-4 h-20 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-6 text-slate-500">
            {error}
          </div>
        ) : sortedDrivers.length > 0 ? (
          <div className="space-y-3">
            {sortedDrivers.map((driver, index) => (
              <DriverCard 
                key={driver.id} 
                driver={{
                  id: driver.id,
                  name: driver.name,
                  vehicle_brand: driver.vehicle_brand,
                  vehicle_model: driver.vehicle_model,
                  vehicle_color: driver.vehicle_color || '',
                  vehicle_plate: driver.vehicle_plate || '',
                  rating: driver.rating,
                  avatar_url: driver.avatar_url,
                  vehicle_type: driver.vehicle_type,
                  available: driver.available
                }} 
                index={index}
                isPinned={pinnedIds.includes(driver.id)}
                onTogglePin={togglePin}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500">
            Nenhum motorista encontrado
          </div>
        )}
      </div>
      <BottomNavigation />
    </div>
  );
};

export default AllDrivers;
