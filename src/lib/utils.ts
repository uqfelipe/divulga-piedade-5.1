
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
  if (!openingHours) return false;
  
  // Get current time in São Paulo timezone
  const saoPauloTimeZone = 'America/Sao_Paulo';
  const now = new Date();
  
  // Get day of week and formatted time in São Paulo timezone
  const dayOfWeekInSaoPaulo = parseInt(formatInTimeZone(now, saoPauloTimeZone, 'i')) - 1; // 0 = Sunday
  const currentHourInSaoPaulo = parseInt(formatInTimeZone(now, saoPauloTimeZone, 'HH'));
  const currentMinuteInSaoPaulo = parseInt(formatInTimeZone(now, saoPauloTimeZone, 'mm'));
  
  const currentTimeInMinutes = currentHourInSaoPaulo * 60 + currentMinuteInSaoPaulo;
  
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = dayNames[dayOfWeekInSaoPaulo];
  
  if (!openingHours[today] || !openingHours[today].open) {
    return false; // Closed on this day
  }
  
  // Check if the business is manually closed for this day
  if (openingHours[today].closed === true) {
    return false; // Manually closed
  }
  
  const { open, close } = openingHours[today];
  
  if (!open || !close) return false;
  
  // Convert opening hours to minutes
  const [openHour, openMinute] = open.split(':').map(Number);
  const openTime = openHour * 60 + openMinute;
  
  // Convert closing hours to minutes
  const [closeHour, closeMinute] = close.split(':').map(Number);
  const closeTime = closeHour * 60 + closeMinute;
  
  // Handle overnight hours (e.g., 22:00 -> 02:00)
  if (closeTime > openTime) {
    return currentTimeInMinutes >= openTime && currentTimeInMinutes < closeTime;
  } else {
    return currentTimeInMinutes >= openTime || currentTimeInMinutes < closeTime;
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
