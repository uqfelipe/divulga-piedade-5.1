import React, { useState, useEffect, useMemo } from 'react';
import { Bus, Calendar, PartyPopper, ChevronRight, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useBusSchedules } from '@/hooks/useBusSchedules';
import { useHolidays } from '@/hooks/useHolidays';
import { Link } from 'react-router-dom';

type DayType = 'seg_sex' | 'sabado' | 'domingo' | 'feriado';

const dayLabels: Record<DayType, { label: string; shortLabel: string }> = {
  seg_sex: { label: 'Segunda a Sexta', shortLabel: 'Seg-Sex' },
  sabado: { label: 'Sábado', shortLabel: 'Sáb' },
  domingo: { label: 'Domingo', shortLabel: 'Dom' },
  feriado: { label: 'Feriados', shortLabel: 'Feriado' },
};

const HomeBusScheduleSection: React.FC = () => {
  const { data: schedules, isLoading } = useBusSchedules();
  const { getTodayType, isTodayHoliday, todayHolidayName } = useHolidays();
  
  const [selectedDay, setSelectedDay] = useState<DayType>(getTodayType());

  useEffect(() => {
    setSelectedDay(getTodayType());
  }, []);

  // Get first schedule for preview - moved BEFORE conditional returns
  const previewSchedule = schedules?.[0];
  const todaySchedules = previewSchedule?.horarios?.[selectedDay] || [];

  // Calculate next bus - moved BEFORE conditional returns
  const { nextBusTime, minutesUntilNext } = useMemo(() => {
    if (todaySchedules.length === 0) return { nextBusTime: null, minutesUntilNext: null };
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    for (const time of todaySchedules) {
      const [hours, minutes] = time.split(':').map(Number);
      const busMinutes = hours * 60 + minutes;
      
      if (busMinutes > currentMinutes) {
        return {
          nextBusTime: time,
          minutesUntilNext: busMinutes - currentMinutes,
        };
      }
    }
    
    return { nextBusTime: null, minutesUntilNext: null };
  }, [todaySchedules]);

  const formatMinutes = (minutes: number): string => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  // Conditional returns AFTER all hooks
  if (isLoading) {
    return (
      <div className="mb-6" style={{ minHeight: '280px' }}>
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!schedules || schedules.length === 0) {
    return null;
  }

  return (
    <div className="mb-6" style={{ minHeight: '280px' }}>
      <Card className="overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800">
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-500 rounded-lg">
                <Bus className="h-4 w-4 text-white" />
              </div>
              <h3 className="font-semibold text-foreground">Horários de Ônibus</h3>
            </div>
            <Link to="/horarios-onibus" className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1">
              Ver todos
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Holiday Alert */}
          {isTodayHoliday && todayHolidayName && (
            <div className="flex items-center gap-2 p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg mb-3">
              <PartyPopper className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                Hoje: <strong>{todayHolidayName}</strong>
              </p>
            </div>
          )}

          {/* Day Selector - Compact */}
          <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
            {(Object.keys(dayLabels) as DayType[]).map((day) => {
              const { shortLabel } = dayLabels[day];
              const isSelected = selectedDay === day;
              const isToday = getTodayType() === day;
              
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`
                    relative px-2 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap
                    ${isSelected
                      ? day === 'feriado'
                        ? 'bg-red-500 text-white'
                        : 'bg-blue-500 text-white'
                      : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    }
                  `}
                >
                  {shortLabel}
                  {isToday && !isSelected && (
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-green-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Next Bus Alert */}
          {nextBusTime && minutesUntilNext !== null && (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 border border-green-500/20 rounded-md mb-2">
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse shrink-0">
                <Clock className="w-3 h-3 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-[10px] text-green-700 dark:text-green-300">
                Próximo em <span className="font-bold">{formatMinutes(minutesUntilNext)}</span>
              </p>
              <span className="text-sm font-bold text-green-600 dark:text-green-400">
                {nextBusTime}
              </span>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 ml-auto">
                {previewSchedule?.linha}
              </Badge>
            </div>
          )}

          {/* No more buses today */}
          {todaySchedules.length > 0 && !nextBusTime && (
            <div className="flex items-center gap-2 p-2 bg-muted/50 border border-border rounded-lg mb-3">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                Não há mais ônibus hoje. Próximos horários amanhã.
              </p>
            </div>
          )}

          {/* Preview Schedule */}
          {previewSchedule && (
            <div className="bg-background/60 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">{previewSchedule.linha}</span>
                {previewSchedule.destino && (
                  <Badge variant="secondary" className="text-xs">
                    {previewSchedule.destino}
                  </Badge>
                )}
              </div>
              
              {todaySchedules.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {todaySchedules.slice(0, 6).map((time, idx) => (
                    <span 
                      key={idx}
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        time === nextBusTime 
                          ? 'bg-green-500 text-white ring-2 ring-green-500/30' 
                          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {time}
                    </span>
                  ))}
                  {todaySchedules.length > 6 && (
                    <span className="px-2 py-0.5 text-muted-foreground text-xs">
                      +{todaySchedules.length - 6} mais
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Sem horários para este dia</p>
              )}

              {previewSchedule.ponto_saida && (
                <p className="text-xs text-muted-foreground mt-2">
                  📍 {previewSchedule.ponto_saida}
                </p>
              )}
            </div>
          )}

          {/* More schedules indicator */}
          {schedules.length > 1 && (
            <p className="text-xs text-muted-foreground text-center mt-3">
              +{schedules.length - 1} {schedules.length - 1 === 1 ? 'linha disponível' : 'linhas disponíveis'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HomeBusScheduleSection;