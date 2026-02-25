import React, { memo, useCallback } from 'react';
import { Star, Car, Bike, Truck, Bus, Pin, PinOff } from 'lucide-react';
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
  isPinned?: boolean;
  onTogglePin?: (driverId: number | string) => void;
}

const DriverCard: React.FC<DriverCardProps> = memo(({ driver, index, isPinned, onTogglePin }) => {
  const navigate = useNavigate();
  const avatarUrl = driver.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(driver.name)}&background=random`;
  const isUnavailable = driver.available === false;
  
  const handleDriverClick = useCallback(() => {
    navigate(`/driver/${driver.id}`);
  }, [navigate, driver.id]);

  const handlePinClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onTogglePin?.(driver.id);
  }, [onTogglePin, driver.id]);
  
  const getVehicleIcon = useCallback(() => {
    const type = driver.vehicle_type?.toLowerCase();
    if (type === 'carro' || type === 'car') return <Car className="w-3 h-3 mr-1" />;
    if (type === 'moto' || type === 'motorcycle') return <Bike className="w-3 h-3 mr-1" />;
    if (type === 'truck' || type === 'caminhão') return <Truck className="w-3 h-3 mr-1" />;
    if (type === 'van') return <Bus className="w-3 h-3 mr-1" />;
    return <Car className="w-3 h-3 mr-1" />;
  }, [driver.vehicle_type]);
  
  const vehicleDescription = driver.vehicle_brand && driver.vehicle_model
    ? `${driver.vehicle_brand} ${driver.vehicle_model}`
    : driver.vehicle_color || driver.vehicle_type || 'Veículo';
  
  return (
    <div 
      className={`bg-card rounded-xl p-4 mb-3 flex items-center justify-between shadow-sm animate-fade-in cursor-pointer active:scale-[0.98] transition-all border-l-[3px] ${isUnavailable ? 'opacity-60 border-destructive/40' : isPinned ? 'border-primary' : 'border-primary/60'}`}
      onClick={handleDriverClick}
    >
      <div className="flex items-center">
        <div className="relative w-11 h-11 rounded-full overflow-hidden mr-3 ring-2 ring-border">
          <img 
            src={avatarUrl} 
            alt={driver.name} 
            className={`w-full h-full object-cover ${isUnavailable ? 'grayscale' : ''}`}
            loading="lazy"
          />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-[15px] text-foreground">{driver.name}</h3>
            {isPinned && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                Fixado
              </span>
            )}
            {isUnavailable && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive">
                Indisponível
              </span>
            )}
          </div>
          <div className="flex items-center text-muted-foreground text-sm mt-0.5">
            {getVehicleIcon()}
            <span>{vehicleDescription}{driver.vehicle_plate ? ` - ${driver.vehicle_plate}` : ''}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {onTogglePin && (
          <button
            onClick={handlePinClick}
            className={`p-1.5 rounded-full transition-colors ${isPinned ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
            title={isPinned ? 'Desafixar' : 'Fixar no topo'}
          >
            {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
          </button>
        )}
        <div className="flex items-center bg-amber-50 dark:bg-amber-500/10 px-2 py-1 rounded-full">
          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 mr-1" />
          <span className="text-sm font-semibold">{driver.rating}</span>
        </div>
      </div>
    </div>
  );
});

DriverCard.displayName = 'DriverCard';

export default DriverCard;
