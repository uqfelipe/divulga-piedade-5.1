
import React from 'react';
import { MapPin, CheckCircle, XCircle, Package, Car, Bike, Truck, Bus } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DriverData } from '@/hooks/useDriverData';

interface DriverVehicleInfoProps {
  driver: DriverData;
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

const DriverVehicleInfo: React.FC<DriverVehicleInfoProps> = ({ driver }) => {
  const vehicleType = vehicleTypeMap[driver.vehicle_type?.toLowerCase() || ''] || { label: driver.vehicle_type || 'Veículo', icon: Car };
  const VehicleIcon = vehicleType.icon;

  return (
    <div className="space-y-4 mt-5">
      {/* Bio */}
      {driver.bio && (
        <Card className="shadow-sm border-border">
          <CardContent className="pt-5">
            <p className="text-muted-foreground">{driver.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Info rápida: disponibilidade, localização, entregas */}
      <div className="flex flex-wrap gap-2">
        <Badge variant={driver.available !== false ? 'default' : 'secondary'} className="gap-1">
          {driver.available !== false ? (
            <><CheckCircle className="w-3 h-3" /> Disponível</>
          ) : (
            <><XCircle className="w-3 h-3" /> Indisponível</>
          )}
        </Badge>

        {(driver.neighborhood || driver.city) && (
          <Badge variant="outline" className="gap-1">
            <MapPin className="w-3 h-3" />
            {[driver.neighborhood, driver.city].filter(Boolean).join(', ')}
          </Badge>
        )}

        {driver.total_deliveries != null && driver.total_deliveries > 0 && (
          <Badge variant="outline" className="gap-1">
            <Package className="w-3 h-3" />
            {driver.total_deliveries} entregas
          </Badge>
        )}
      </div>

      {/* Informações do Veículo */}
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
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DriverVehicleInfo;
