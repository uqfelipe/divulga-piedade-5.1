import { parseCityFromDb } from '@/utils/cityHelpers';

/**
 * Determina se um item (comércio, motorista, anúncio) deve ser exibido
 * com base nas cidades do usuário logado.
 *
 * Regras:
 * - Sem usuário logado → mostra tudo
 * - Admin/moderador → mostra tudo
 * - Usuário sem cidade → mostra tudo
 * - Item sem cidade → mostra (compatibilidade)
 * - Interseção de cidades → mostra se pelo menos uma em comum
 */
export function shouldShowByCity(
  itemCity: unknown,
  userCities: string[],
  userId: string | null,
  isAdminOrMod: boolean
): boolean {
  if (!userId) return true;
  if (isAdminOrMod) return true;
  if (userCities.length === 0) return true;

  const itemCities = parseCityFromDb(itemCity);
  if (itemCities.length === 0) return true;

  const userCitiesLower = userCities.map(c => c.toLowerCase());
  return itemCities.some(c => userCitiesLower.includes(c.toLowerCase()));
}
