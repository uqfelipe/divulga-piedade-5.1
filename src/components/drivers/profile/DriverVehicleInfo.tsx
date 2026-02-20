
import React, { useState, useCallback } from 'react';
import { MapPin, CheckCircle, XCircle, Package, Car, Bike, Truck, Bus, ChevronDown, Star } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DriverData } from '@/hooks/useDriverData';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import DriverRatingSection from './DriverRatingSection';

interface DriverVehicleInfoProps {
  driver: DriverData;
  onRefresh?: () => void;
}

const vehicleTypeMap: Record<string, { label: string; icon: React.ElementType }> = {
  car: { label: 'Carro', icon: Car },
  carro: { label: 'Carro', icon: Car },
  motorcycle: { label: 'Moto', icon: Bike },
  moto: { label: 'Moto', icon: Bike },
  truck: { label: 'Caminhão', icon: Truck },
  caminhão: { label: 'Caminhão', icon: Truck },
  van: { label: 'Van', icon: Bus },
};

const DriverVehicleInfo: React.FC<DriverVehicleInfoProps> = ({ driver, onRefresh }) => {
  const [bioOpen, setBioOpen] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const { user } = useAuth();
  const vehicleType = vehicleTypeMap[driver.vehicle_type?.toLowerCase() || ''] || { label: driver.vehicle_type || 'Veículo', icon: Car };
  const VehicleIcon = vehicleType.icon;

  const handleAvaliarClick = () => {
    if (!user) {
      toast.error('Você precisa estar logado para avaliar.');
      return;
    }
    setShowRating(!showRating);
  };

  return (
    <div className="space-y-4 mt-5">
      {/* Bio */}
      {driver.bio && (
        <Collapsible open={bioOpen} onOpenChange={setBioOpen}>
          <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <p className={`text-sm text-muted-foreground leading-relaxed ${!bioOpen ? 'line-clamp-2' : ''}`}>
              {driver.bio}
            </p>
            {driver.bio.length > 100 && (
              <CollapsibleTrigger className="mt-2 flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                {bioOpen ? 'Ver menos' : 'Ler mais'}
                <ChevronDown className={`w-3 h-3 transition-transform ${bioOpen ? 'rotate-180' : ''}`} />
              </CollapsibleTrigger>
            )}
          </div>
        </Collapsible>
      )}

      {/* Info rápida */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={driver.available !== false ? 'default' : 'secondary'} className="gap-1">
          {driver.available !== false ? (
            <><CheckCircle className="w-3 h-3" /> Disponível</>
          ) : (
            <><XCircle className="w-3 h-3" /> Indisponível</>
          )}
        </Badge>

        <Badge variant="outline" className="gap-1 cursor-pointer hover:bg-accent" onClick={handleAvaliarClick}>
          <Star className="w-3 h-3" /> Avaliar
        </Badge>
      </div>

      {/* Seção de avaliação */}
      {showRating && (
        <DriverRatingSection
          driverId={driver.id}
          ratings={driver.ratings || null}
          onRatingSubmitted={() => onRefresh?.()}
        />
      )}

      <Card className="shadow-sm border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <VehicleIcon className="w-5 h-5" />
            Informações do Veículo
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {driver.vehicle_photo && (
            <div className="mb-4 rounded-lg overflow-hidden">
              <img 
                src={driver.vehicle_photo} 
                alt="Foto do veículo" 
                className="w-full h-48 object-cover"
              />
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-4">
            {driver.vehicle_type && (
              <div>
                <p className="text-sm text-muted-foreground">Tipo</p>
                <p className="font-medium">{vehicleType.label}</p>
              </div>
            )}
            {driver.vehicle_brand && (
              <div>
                <p className="text-sm text-muted-foreground">Marca</p>
                <p className="font-medium">{driver.vehicle_brand}</p>
              </div>
            )}
            {driver.vehicle_model && (
              <div>
                <p className="text-sm text-muted-foreground">Modelo</p>
                <p className="font-medium">{driver.vehicle_model}</p>
              </div>
            )}
            {driver.vehicle_year && (
              <div>
                <p className="text-sm text-muted-foreground">Ano</p>
                <p className="font-medium">{driver.vehicle_year}</p>
              </div>
            )}
            {driver.vehicle_color && (
              <div>
                <p className="text-sm text-muted-foreground">Cor</p>
                <p className="font-medium">{driver.vehicle_color}</p>
              </div>
            )}
            {driver.vehicle_plate && (
              <div>
                <p className="text-sm text-muted-foreground">Placa</p>
                <p className="font-medium font-mono tracking-wider">{driver.vehicle_plate}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DriverVehicleInfo;
