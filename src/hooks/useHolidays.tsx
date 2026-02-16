import { useMemo } from 'react';

// Brazilian national holidays - fixed dates
const FIXED_HOLIDAYS: Array<{ month: number; day: number; name: string }> = [
  { month: 1, day: 1, name: 'Ano Novo' },
  { month: 4, day: 21, name: 'Tiradentes' },
  { month: 5, day: 1, name: 'Dia do Trabalho' },
  { month: 9, day: 7, name: 'Independência' },
  { month: 10, day: 12, name: 'Nossa Sra. Aparecida' },
  { month: 11, day: 2, name: 'Finados' },
  { month: 11, day: 15, name: 'Proclamação da República' },
  { month: 12, day: 25, name: 'Natal' },
];

// Calculate Easter date using Anonymous Gregorian algorithm
const calculateEaster = (year: number): Date => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
};

// Get variable holidays for a year (based on Easter)
const getVariableHolidays = (year: number): Array<{ date: Date; name: string }> => {
  const easter = calculateEaster(year);
  
  // Carnival: 47 days before Easter (Tuesday)
  const carnival = new Date(easter);
  carnival.setDate(easter.getDate() - 47);
  
  // Good Friday: 2 days before Easter
  const goodFriday = new Date(easter);
  goodFriday.setDate(easter.getDate() - 2);
  
  // Corpus Christi: 60 days after Easter
  const corpusChristi = new Date(easter);
  corpusChristi.setDate(easter.getDate() + 60);
  
  return [
    { date: carnival, name: 'Carnaval' },
    { date: goodFriday, name: 'Sexta-feira Santa' },
    { date: corpusChristi, name: 'Corpus Christi' },
  ];
};

export const useHolidays = () => {
  const today = new Date();
  const year = today.getFullYear();
  
  const holidays = useMemo(() => {
    const allHolidays: Array<{ date: Date; name: string }> = [];
    
    // Add fixed holidays for current year
    FIXED_HOLIDAYS.forEach(({ month, day, name }) => {
      allHolidays.push({ date: new Date(year, month - 1, day), name });
    });
    
    // Add variable holidays
    allHolidays.push(...getVariableHolidays(year));
    
    return allHolidays;
  }, [year]);
  
  const isHoliday = (date: Date = today): boolean => {
    return holidays.some(
      (holiday) =>
        holiday.date.getDate() === date.getDate() &&
        holiday.date.getMonth() === date.getMonth() &&
        holiday.date.getFullYear() === date.getFullYear()
    );
  };
  
  const getHolidayName = (date: Date = today): string | null => {
    const holiday = holidays.find(
      (h) =>
        h.date.getDate() === date.getDate() &&
        h.date.getMonth() === date.getMonth() &&
        h.date.getFullYear() === date.getFullYear()
    );
    return holiday?.name || null;
  };
  
  const getTodayType = (): 'seg_sex' | 'sabado' | 'domingo' | 'feriado' => {
    if (isHoliday(today)) return 'feriado';
    
    const dayOfWeek = today.getDay();
    if (dayOfWeek === 0) return 'domingo';
    if (dayOfWeek === 6) return 'sabado';
    return 'seg_sex';
  };
  
  return {
    holidays,
    isHoliday,
    getHolidayName,
    getTodayType,
    isTodayHoliday: isHoliday(today),
    todayHolidayName: getHolidayName(today),
  };
};
