/**
 * Helpers para manipulação do campo city (jsonb array no banco).
 * O banco armazena city como jsonb: ["Caratinga", "Piedade de Caratinga"]
 */

/** Converte o valor vindo do banco (jsonb) em string[] */
export function parseCityFromDb(city: unknown): string[] {
  if (!city) return [];
  if (Array.isArray(city)) return city.filter(Boolean).map(String);
  if (typeof city === 'string') {
    try {
      const parsed = JSON.parse(city);
      if (Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
    } catch {
      // fallback: comma-separated text (legacy)
      return city.split(',').map(c => c.trim()).filter(Boolean);
    }
  }
  return [];
}

/** Converte string[] para exibição: "Caratinga, Pederneira" */
export function cityToDisplay(city: unknown): string {
  return parseCityFromDb(city).join(', ');
}

/** Verifica se o campo city tem pelo menos uma cidade */
export function hasCityValue(city: unknown): boolean {
  return parseCityFromDb(city).length > 0;
}
