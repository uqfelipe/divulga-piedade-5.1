import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SectionHeader from '../SectionHeader';
import DriverCard from '../DriverCard';
import { Car, Bike, Truck, Bus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Json } from '@/integrations/supabase/types';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

export type VehicleFilter = 'all' | 'Carro' | 'Moto' | 'Caminhão' | 'Van';

interface DriversSectionProps {
  vehicleFilter: VehicleFilter;
  setVehicleFilter: (value: VehicleFilter) => void;
}

interface DbDriver {
  id: number;
  name: string;
  vehicle_type: string;
  vehicle_plate: string;
  vehicle_brand?: string | null;
  vehicle_model?: string | null;
  vehicle_color: string;
  rating: number;
  avatar_url?: string | null;
  phone: string;
  whatsapp?: string | null;
  vehicle_photo?: string | null;
  working_hours?: Json | null;
  available?: boolean;
}

const DriversSection: React.FC<DriversSectionProps> = ({ 
  vehicleFilter, 
  setVehicleFilter 
}) => {
  const navigate = useNavigate();
  const cityCtx = useUserCityContext();
  const [drivers, setDrivers] = useState<DbDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    async function fetchDrivers() {
      try {
        setLoading(true);
        
        let query = supabase
          .from('drivers_public')
          .select('*')
          .eq('available', true);
        
        if (vehicleFilter !== 'all') {
          query = query.eq('vehicle_type', vehicleFilter);
        }
        
        const { data, error } = await query.limit(20);
        
        if (error) {
          throw error;
        }
        
        // Type cast and filter by city
        const typedData = data as unknown as (DbDriver & { city?: unknown })[];
        const filtered = (typedData || []).filter(d =>
          shouldShowByCity(d.city, cityCtx.userCities, cityCtx.userId, cityCtx.isAdminOrMod)
        );
        setDrivers(filtered.slice(0, 3));
      } catch (err) {
        logger.error('Error fetching drivers:', err);
        setError('Falha ao carregar os motoristas');
      } finally {
        setLoading(false);
      }
    }
    
    fetchDrivers();
  }, [vehicleFilter, cityCtx.userCities, cityCtx.isAdminOrMod]);
  
  const handleFilterChange = (value: VehicleFilter) => {
    setVehicleFilter(value);
    navigate(`/drivers/${value}`);
  };
  
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <SectionHeader 
          title="Motoristas" 
          delay="0.3s" 
          className="mb-0"
        />
        <Select 
          value={vehicleFilter} 
          onValueChange={handleFilterChange}
        >
          <SelectTrigger className="w-[140px] h-9 text-sm">
            <SelectValue placeholder="Tipo de veículo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="flex items-center">
              <span className="flex items-center">
                <Car className="w-4 h-4 mr-1 inline" />
                <Bike className="w-4 h-4 mr-1 inline" />
                <Truck className="w-4 h-4 mr-1 inline" />
                <Bus className="w-4 h-4 mr-1 inline" />
                <span>Todos</span>
              </span>
            </SelectItem>
            <SelectItem value="Carro" className="flex items-center">
              <span className="flex items-center">
                <Car className="w-4 h-4 mr-1 inline" />
                <span>Carro</span>
              </span>
            </SelectItem>
            <SelectItem value="Moto" className="flex items-center">
              <span className="flex items-center">
                <Bike className="w-4 h-4 mr-1 inline" />
                <span>Moto</span>
              </span>
            </SelectItem>
            <SelectItem value="Caminhão" className="flex items-center">
              <span className="flex items-center">
                <Truck className="w-4 h-4 mr-1 inline" />
                <span>Caminhão</span>
              </span>
            </SelectItem>
            <SelectItem value="Van" className="flex items-center">
              <span className="flex items-center">
                <Bus className="w-4 h-4 mr-1 inline" />
                <span>Van</span>
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {loading ? (
        <div className="flex flex-col space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-muted rounded-xl p-4 h-20 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-6 text-muted-foreground">
          {error}
        </div>
      ) : drivers.length > 0 ? (
        drivers.map((driver, index) => (
          <DriverCard 
            key={driver.id} 
            driver={{
              id: driver.id,
              name: driver.name,
              vehicle_brand: driver.vehicle_brand,
              vehicle_model: driver.vehicle_model,
              vehicle_color: driver.vehicle_color,
              vehicle_plate: driver.vehicle_plate,
              rating: driver.rating,
              avatar_url: driver.avatar_url,
              vehicle_type: driver.vehicle_type
            }} 
            index={index} 
          />
        ))
      ) : (
        <div className="text-center py-6 text-muted-foreground">
          Nenhum motorista encontrado
        </div>
      )}
    </section>
  );
};

export default DriversSection;
