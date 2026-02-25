import { parseCityFromDb } from '@/utils/cityHelpers';

/**
 * Determina se um anúncio deve ser exibido para o usuário com base nas cidades.
 * 
 * Regras:
 * - Usuário não logado → mostra tudo
 * - Usuário sem cidade no perfil → mostra tudo
 * - Admin/moderador → mostra tudo
 * - Item sem city definido → mostra (compatibilidade com anúncios antigos)
 * - Usuário é dono do anúncio → mostra
 * - Pelo menos uma cidade em comum → mostra
 * - Senão → oculta
 */
export function shouldShowSellItem(
  itemCity: unknown,
  itemUserId: string | null,
  userCities: string[],
  userId: string | null,
  isAdminOrMod: boolean
): boolean {
  // Não logado → mostra tudo
  if (!userId) return true;

  // Admin/moderador → mostra tudo
  if (isAdminOrMod) return true;

  // Usuário sem cidade → mostra tudo
  if (userCities.length === 0) return true;

  // Item sem city → mostra (anúncio antigo)
  const itemCities = parseCityFromDb(itemCity);
  if (itemCities.length === 0) return true;

  // Dono do anúncio → mostra
  if (itemUserId && itemUserId === userId) return true;

  // Interseção de cidades
  const userCitiesLower = userCities.map(c => c.toLowerCase());
  return itemCities.some(c => userCitiesLower.includes(c.toLowerCase()));
}
