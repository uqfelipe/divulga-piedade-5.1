
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatInTimeZone } from "date-fns-tz"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

export function isBusinessOpen(openingHours: any): boolean {
  try {
    if (!openingHours) return false;
    
    // Get current time in São Paulo timezone
    const saoPauloTimeZone = 'America/Sao_Paulo';
    const now = new Date();
    
    // 'i' returns ISO day: 1=Monday..7=Sunday. Use modulo to convert: 7%7=0(Sun), 1%7=1(Mon)..6%7=6(Sat)
    const isoDay = parseInt(formatInTimeZone(now, saoPauloTimeZone, 'i'));
    const dayOfWeekInSaoPaulo = isoDay % 7; // 0=Sunday, 1=Monday...6=Saturday
    const currentHourInSaoPaulo = parseInt(formatInTimeZone(now, saoPauloTimeZone, 'HH'));
    const currentMinuteInSaoPaulo = parseInt(formatInTimeZone(now, saoPauloTimeZone, 'mm'));
    
    const currentTimeInMinutes = currentHourInSaoPaulo * 60 + currentMinuteInSaoPaulo;
    
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today = dayNames[dayOfWeekInSaoPaulo];
    
    if (!openingHours[today] || !openingHours[today].open) {
      return false;
    }
    
    if (openingHours[today].closed === true) {
      return false;
    }
    
    const { open, close } = openingHours[today];
    
    // Defensive: ensure open/close are strings before splitting
    if (!open || !close || typeof open !== 'string' || typeof close !== 'string') return false;
    
    const [openHour, openMinute] = open.split(':').map(Number);
    const openTime = openHour * 60 + (openMinute || 0);
    
    const [closeHour, closeMinute] = close.split(':').map(Number);
    const closeTime = closeHour * 60 + (closeMinute || 0);
    
    if (closeTime > openTime) {
      return currentTimeInMinutes >= openTime && currentTimeInMinutes < closeTime;
    } else {
      return currentTimeInMinutes >= openTime || currentTimeInMinutes < closeTime;
    }
  } catch (error) {
    console.warn('isBusinessOpen error:', error);
    return false;
  }
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/**
 * Formats a birthday input to DD/MM/YYYY format
 * @param value The input value to format
 * @returns The formatted birthday string
 */
export function formatBirthday(value: string): string {
  // Remove non-numeric characters
  const numericOnly = value.replace(/[^\d]/g, '');
  
  // Apply the formatting pattern DD/MM/YYYY
  let formattedValue = '';
  
  if (numericOnly.length > 0) {
    // Add day
    formattedValue = numericOnly.substring(0, Math.min(2, numericOnly.length));
    
    // Add month
    if (numericOnly.length > 2) {
      formattedValue += '/' + numericOnly.substring(2, Math.min(4, numericOnly.length));
      
      // Add year
      if (numericOnly.length > 4) {
        formattedValue += '/' + numericOnly.substring(4, Math.min(8, numericOnly.length));
      }
    }
  }
  
  return formattedValue;
}

// Add more utility functions as needed
