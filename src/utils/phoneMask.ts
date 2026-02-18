/**
 * Formats a phone number string with Brazilian mask: +55 33 99999-9999
 */
export const formatPhone = (value: string): string => {
  let digits = value.replace(/\D/g, '').slice(0, 13);
  
  // Ensure starts with 55
  if (digits.length > 0 && !digits.startsWith('55')) {
    digits = '55' + digits;
    digits = digits.slice(0, 13);
  }
  
  if (digits.length === 0) return '+55';
  if (digits.length <= 2) return `+${digits}`;
  if (digits.length <= 4) return `+${digits.slice(0, 2)} ${digits.slice(2)}`;
  if (digits.length <= 9) return `+${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4)}`;
  return `+${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 9)}-${digits.slice(9)}`;
};

/**
 * Removes formatting, returns only digits
 */
export const unformatPhone = (value: string): string => {
  return value.replace(/\D/g, '');
};
