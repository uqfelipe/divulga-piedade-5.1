import React, { memo, useCallback } from 'react';
import { Star, Car, Bike, Truck, Bus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DriverCardProps {
  driver: {
    id: string | number;
    name: string;
    vehicle_brand?: string | null;
    vehicle_model?: string | null;
    vehicle_color?: string | null;
    vehicle_plate?: string | null;
    rating: number;
    avatar_url?: string | null;
    vehicle_type: string;
    available?: boolean | null;
  };
  index: number;
}

const DriverCard: React.FC<DriverCardProps> = memo(({ driver, index }) => {
  const navigate = useNavigate();
  const avatarUrl = driver.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(driver.name)}&background=random`;
  const isUnavailable = driver.available === false;
  
  const handleDriverClick = useCallback(() => {
    navigate(`/driver/${driver.id}`);
  }, [navigate, driver.id]);
  
  // Map vehicle types to icons
  const getVehicleIcon = useCallback(() => {
    const type = driver.vehicle_type?.toLowerCase();
    if (type === 'carro' || type === 'car') return <Car className="w-3 h-3 mr-1" />;
    if (type === 'moto' || type === 'motorcycle') return <Bike className="w-3 h-3 mr-1" />;
    if (type === 'truck' || type === 'caminhão') return <Truck className="w-3 h-3 mr-1" />;
    if (type === 'van') return <Bus className="w-3 h-3 mr-1" />;
    return <Car className="w-3 h-3 mr-1" />;
  }, [driver.vehicle_type]);
  
  // Build vehicle description
  const vehicleDescription = driver.vehicle_brand && driver.vehicle_model
    ? `${driver.vehicle_brand} ${driver.vehicle_model}`
    : driver.vehicle_color || driver.vehicle_type || 'Veículo';
  
  return (
    <div 
      className={`bg-card rounded-xl p-4 mb-3 flex items-center justify-between shadow-sm animate-fade-in card-hover cursor-pointer active:scale-[0.98] transition-transform ${isUnavailable ? 'opacity-60' : ''}`}
      onClick={handleDriverClick}
    >
      <div className="flex items-center">
        <div className="relative w-10 h-10 rounded-full overflow-hidden mr-3">
          <img 
            src={avatarUrl} 
            alt={driver.name} 
            className={`w-full h-full object-cover ${isUnavailable ? 'grayscale' : ''}`}
            loading="lazy"
          />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-base text-foreground">{driver.name}</h3>
            {isUnavailable && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive">
                Indisponível
              </span>
            )}
          </div>
          <div className="flex items-center text-muted-foreground text-sm">
            {getVehicleIcon()}
            <span>{vehicleDescription}{driver.vehicle_plate ? ` - ${driver.vehicle_plate}` : ''}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center">
        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
        <span className="text-sm font-medium">{driver.rating}</span>
      </div>
    </div>
  );
});

DriverCard.displayName = 'DriverCard';

export default DriverCard;
