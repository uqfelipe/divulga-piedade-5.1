import React, { useState, useEffect } from 'react';
import { Bus, Calendar, PartyPopper } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBusSchedules } from '@/hooks/useBusSchedules';
import { useHolidays } from '@/hooks/useHolidays';
import BusScheduleCard from './BusScheduleCard';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type DayType = 'seg_sex' | 'sabado' | 'domingo' | 'feriado';

const dayLabels: Record<DayType, { label: string; shortLabel: string; icon?: React.ReactNode }> = {
  seg_sex: { label: 'Segunda a Sexta', shortLabel: 'Seg-Sex' },
  sabado: { label: 'Sábado', shortLabel: 'Sáb' },
  domingo: { label: 'Domingo', shortLabel: 'Dom' },
  feriado: { label: 'Feriados', shortLabel: 'Feriado', icon: <PartyPopper className="w-3 h-3" /> },
};

const BusScheduleSection: React.FC = () => {
  const { data: schedules, isLoading } = useBusSchedules();
  const { getTodayType, isTodayHoliday, todayHolidayName } = useHolidays();
  
  const [selectedDay, setSelectedDay] = useState<DayType>(getTodayType());
  const [selectedLine, setSelectedLine] = useState<string>('all');

  // Auto-select today's type on mount
  useEffect(() => {
    setSelectedDay(getTodayType());
  }, []);

  const filteredSchedules = schedules?.filter(
    (schedule) => selectedLine === 'all' || schedule.id === selectedLine
  );

  const uniqueLines = schedules?.map((s) => ({ id: s.id, linha: s.linha })) || [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!schedules || schedules.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Bus className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>Nenhum horário de ônibus disponível</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Holiday Alert */}
      {isTodayHoliday && todayHolidayName && (
        <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
          <PartyPopper className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
            Hoje é <strong>{todayHolidayName}</strong> - Horários de feriado selecionados
          </p>
        </div>
      )}

      {/* Line Selector */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Bus className="w-4 h-4" />
          Selecione a Linha
        </label>
        <Select value={selectedLine} onValueChange={setSelectedLine}>
          <SelectTrigger className="w-full bg-background">
            <SelectValue placeholder="Selecione uma linha" />
          </SelectTrigger>
          <SelectContent className="bg-background border-border">
            <SelectItem value="all">🚌 Todas as linhas</SelectItem>
            {uniqueLines.map((line) => (
              <SelectItem key={line.id} value={line.id}>
                {line.linha}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Day Selector Tabs */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Dia da Semana
        </label>
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(dayLabels) as DayType[]).map((day) => {
            const { shortLabel, icon } = dayLabels[day];
            const isSelected = selectedDay === day;
            const isToday = getTodayType() === day;
            
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`
                  relative px-2 py-2.5 rounded-lg text-xs font-medium transition-all
                  flex items-center justify-center gap-1
                  ${isSelected
                    ? day === 'feriado'
                      ? 'bg-red-500 text-white shadow-md'
                      : 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                  }
                `}
              >
                {icon}
                <span>{shortLabel}</span>
                {isToday && !isSelected && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
                )}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground text-center">
          Hoje: {format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}
          {isTodayHoliday && ` (${todayHolidayName})`}
        </p>
      </div>

      {/* Schedule Cards */}
      <div className="space-y-4 pt-2">
        {filteredSchedules?.map((schedule) => (
          <BusScheduleCard
            key={schedule.id}
            schedule={schedule}
            selectedDay={selectedDay}
          />
        ))}
      </div>
    </div>
  );
};

export default BusScheduleSection;
