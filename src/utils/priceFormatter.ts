/**
 * Formats a number to Brazilian Real currency format
 * @param value - The number to format
 * @returns Formatted string (e.g., "1.500,00")
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Parses a Brazilian currency string to a number
 * @param value - The currency string to parse (e.g., "1.500,00")
 * @returns The numeric value (e.g., 1500)
 */
export const parseCurrency = (value: string): number => {
  if (!value || value.trim() === '') return 0;
  
  let cleaned = value.trim();
  
  // Se tem vírgula e ponto, assume formato BR (1.000,50)
  if (cleaned.includes('.') && cleaned.includes(',')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  }
  // Se tem apenas vírgula, assume decimal BR (10,50)
  else if (cleaned.includes(',')) {
    cleaned = cleaned.replace(',', '.');
  }
  // Se tem apenas ponto, mantém como está (pode ser 10.5 ou 10.000)
  
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};
