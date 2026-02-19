
import React from 'react';
import { MapPin, CheckCircle, CreditCard } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DriverData } from '@/hooks/useDriverData';

interface DriverVehicleInfoProps {
  driver: DriverData;
}

const DriverVehicleInfo: React.FC<DriverVehicleInfoProps> = ({ driver }) => {
  return (
    <Card className="mt-5 shadow-sm border-gray-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold">Informações do Veículo</CardTitle>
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
          {driver.vehicle_brand && (
            <div>
              <p className="text-sm text-gray-500">Marca</p>
              <p className="font-medium">{driver.vehicle_brand}</p>
            </div>
          )}
          {driver.vehicle_model && (
            <div>
              <p className="text-sm text-gray-500">Modelo</p>
              <p className="font-medium">{driver.vehicle_model}</p>
            </div>
          )}
          {driver.vehicle_year && (
            <div>
              <p className="text-sm text-gray-500">Ano</p>
              <p className="font-medium">{driver.vehicle_year}</p>
            </div>
          )}
          {driver.vehicle_color && (
            <div>
              <p className="text-sm text-gray-500">Cor</p>
              <p className="font-medium">{driver.vehicle_color}</p>
            </div>
          )}
          {driver.vehicle_type && (
            <div>
              <p className="text-sm text-gray-500">Tipo</p>
              <p className="font-medium">{driver.vehicle_type}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default DriverVehicleInfo;
