
import React, { useState, useEffect } from 'react';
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
  const [vehicleFilter, setVehicleFilter] = useState<VehicleFilter>(filter as VehicleFilter);
  const [searchTerm, setSearchTerm] = useState('');
  const [drivers, setDrivers] = useState<DbDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSEO({
    title: 'Motoristas e Entregadores',
    description: 'Encontre motoristas e entregadores em Piedade de Caratinga, Minas Gerais. Serviço de transporte e entregas rápidas.',
    keywords: 'motoristas piedade de caratinga, entregadores, motoboys, transporte, entregas, caratinga, minas gerais',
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
          .from('drivers')
          .select('*')
          .or('expirado.is.null,expirado.gte.' + new Date().toISOString().split('T')[0])
          .order('available', { ascending: false, nullsFirst: false })
          .order('rating', { ascending: false });
        
        if (vehicleFilter !== 'all') {
          query = query.eq('vehicle_type', vehicleFilter);
        }
        
        const { data, error } = await query;
        
        if (error) {
          throw error;
        }
        
        // Type cast the data to match our DbDriver interface
        const typedData = data as unknown as DbDriver[];
        setDrivers(typedData || []);
      } catch (err) {
        logger.error('Error fetching drivers:', err);
        setError('Falha ao carregar os motoristas');
      } finally {
        setLoading(false);
      }
    }
    
    fetchDrivers();
  }, [vehicleFilter]);
  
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
        ) : filteredDrivers.length > 0 ? (
          <div className="space-y-3">
            {filteredDrivers.map((driver, index) => (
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
