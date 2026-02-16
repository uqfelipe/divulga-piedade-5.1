import React, { useMemo } from 'react';
import { MapPin, Clock, Bus, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BusSchedule } from '@/hooks/useBusSchedules';

interface BusScheduleCardProps {
  schedule: BusSchedule;
  selectedDay: 'seg_sex' | 'sabado' | 'domingo' | 'feriado';
}

const BusScheduleCard: React.FC<BusScheduleCardProps> = ({ schedule, selectedDay }) => {
  const horarios = schedule.horarios?.[selectedDay] || [];
  
  const { nextBusIndex, minutesUntilNext } = useMemo(() => {
    if (horarios.length === 0) return { nextBusIndex: -1, minutesUntilNext: null };
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    for (let i = 0; i < horarios.length; i++) {
      const [hours, minutes] = horarios[i].split(':').map(Number);
      const busMinutes = hours * 60 + minutes;
      
      if (busMinutes > currentMinutes) {
        return {
          nextBusIndex: i,
          minutesUntilNext: busMinutes - currentMinutes,
        };
      }
    }
    
    return { nextBusIndex: -1, minutesUntilNext: null };
  }, [horarios]);
  
  const formatMinutes = (minutes: number): string => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };
  
  const isTimePassed = (time: string): boolean => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes <= currentMinutes;
  };

  if (horarios.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Bus className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{schedule.linha}</h3>
            {schedule.destino && (
              <p className="text-sm text-muted-foreground">{schedule.destino}</p>
            )}
          </div>
        </div>
        <div className="text-center py-8 text-muted-foreground">
          <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>Sem horários disponíveis para este dia</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <Bus className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg text-foreground">{schedule.linha}</h3>
            {schedule.destino && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {schedule.destino}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Departure Point */}
        {schedule.ponto_saida && (
          <div className="flex items-center gap-2 p-2 bg-accent/50 rounded-lg">
            <MapPin className="w-4 h-4 text-primary shrink-0" />
            <div>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Ponto de Saída</span>
              <p className="text-sm font-medium text-foreground">{schedule.ponto_saida}</p>
            </div>
          </div>
        )}

        {/* Next Bus Alert */}
        {nextBusIndex >= 0 && minutesUntilNext !== null && (
          <div className="flex items-center gap-2 p-2 bg-green-500/10 border border-green-500/20 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse">
              <Clock className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-green-700 dark:text-green-300">
                Próximo ônibus em {formatMinutes(minutesUntilNext)}
              </p>
              <p className="text-lg font-bold text-green-600 dark:text-green-400">
                {horarios[nextBusIndex]}
              </p>
            </div>
          </div>
        )}

        {/* Schedule Grid */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Horários ({horarios.length} saídas)
          </p>
          <div className="flex flex-wrap gap-2">
            {horarios.map((time, index) => {
              const isPast = isTimePassed(time);
              const isNext = index === nextBusIndex;
              
              return (
                <Badge
                  key={index}
                  variant={isNext ? 'default' : 'outline'}
                  className={`
                    text-sm font-mono px-3 py-1.5 transition-all
                    ${isNext 
                      ? 'bg-green-500 hover:bg-green-600 text-white border-green-500 ring-2 ring-green-500/30' 
                      : isPast 
                        ? 'opacity-40 bg-muted/50' 
                        : 'hover:bg-accent'
                    }
                  `}
                >
                  {time}
                </Badge>
              );
            })}
          </div>
        </div>

        {/* Observation */}
        {schedule.observacao && (
          <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <p className="text-sm text-amber-700 dark:text-amber-300">{schedule.observacao}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BusScheduleCard;
