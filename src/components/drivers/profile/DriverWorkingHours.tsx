
import React from 'react';
import { Clock } from 'lucide-react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { WorkingHours } from '@/hooks/useDriverData';

interface DriverWorkingHoursProps {
  workingHours: WorkingHours | null;
}

const DriverWorkingHours: React.FC<DriverWorkingHoursProps> = ({ workingHours }) => {
  const getDayName = (day: string): string => {
    const days: {[key: string]: string} = {
      monday: 'Segunda-feira',
      tuesday: 'Terça-feira',
      wednesday: 'Quarta-feira',
      thursday: 'Quinta-feira',
      friday: 'Sexta-feira',
      saturday: 'Sábado',
      sunday: 'Domingo'
    };
    return days[day] || day;
  };
  
  const isEmptyObject = (obj: any): boolean => {
    return obj && Object.keys(obj).length === 0;
  };
  
  if (!workingHours || isEmptyObject(workingHours)) {
    return null;
  }
  
  return (
    <Card className="mt-4 shadow-sm border-gray-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold flex items-center">
          <Clock className="w-5 h-5 mr-2" />
          Horário de Atendimento
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {Object.entries(workingHours).map(([day, hours]) => (
            <div key={day} className="flex justify-between items-center py-1">
              <span className="font-medium">{getDayName(day)}</span>
              <span className="text-gray-700">
                {hours ? `${hours.open} às ${hours.close}` : 'Fechado'}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default DriverWorkingHours;
