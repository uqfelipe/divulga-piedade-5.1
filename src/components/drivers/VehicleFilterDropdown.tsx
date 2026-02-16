
import React from 'react';
import { Car, Bike, Truck, Bus } from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { VehicleFilter } from '../home/DriversSection';

interface VehicleFilterDropdownProps {
  currentFilter: VehicleFilter;
  onFilterChange: (filter: VehicleFilter) => void;
}

const VehicleFilterDropdown: React.FC<VehicleFilterDropdownProps> = ({ 
  currentFilter, 
  onFilterChange 
}) => {
  return (
    <div className="relative">
      <Select value={currentFilter} onValueChange={onFilterChange}>
        <SelectTrigger className="w-[140px] h-9 text-sm rounded-full border-vtrini-cyan/30 bg-vtrini-light text-vtrini-dark">
          <SelectValue placeholder="Filtrar por">
            <div className="flex items-center">
              {currentFilter === 'all' && (
                <>
                  <Car className="w-4 h-4 mr-1 inline" />
                  <Bike className="w-4 h-4 mr-1 inline" />
                  <Truck className="w-4 h-4 mr-1 inline" />
                  <Bus className="w-4 h-4 mr-1 inline" />
                  <span>Todos</span>
                </>
              )}
              {currentFilter === 'Carro' && (
                <>
                  <Car className="w-4 h-4 mr-1 inline" />
                  <span>Carro</span>
                </>
              )}
              {currentFilter === 'Moto' && (
                <>
                  <Bike className="w-4 h-4 mr-1 inline" />
                  <span>Moto</span>
                </>
              )}
              {currentFilter === 'Caminhão' && (
                <>
                  <Truck className="w-4 h-4 mr-1 inline" />
                  <span>Caminhão</span>
                </>
              )}
              {currentFilter === 'Van' && (
                <>
                  <Bus className="w-4 h-4 mr-1 inline" />
                  <span>Van</span>
                </>
              )}
            </div>
          </SelectValue>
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
  );
};

export default VehicleFilterDropdown;
