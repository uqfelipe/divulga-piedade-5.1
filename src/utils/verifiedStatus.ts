/**
 * Verifica se o usuário está realmente verificado (selo ativo e não expirado).
 */
export function isVerifiedActive(
  isVerified: boolean | null | undefined,
  verifiedExpiresAt: string | null | undefined
): boolean {
  if (!isVerified || !verifiedExpiresAt) return false;
  return new Date(verifiedExpiresAt) > new Date();
}

/**
 * Retorna os dias restantes do selo verificado.
 * Retorna 0 se expirado ou sem data.
 */
export function getVerifiedDaysRemaining(
  verifiedExpiresAt: string | null | undefined
): number {
  if (!verifiedExpiresAt) return 0;
  const now = new Date();
  const expires = new Date(verifiedExpiresAt);
  const diff = expires.getTime() - now.getTime();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Retorna a porcentagem de progresso do selo (0 a 100).
 * 100 = acabou de ativar, 0 = expirou.
 */
export function getVerifiedProgress(
  verifiedAt: string | null | undefined,
  verifiedExpiresAt: string | null | undefined
): number {
  if (!verifiedAt || !verifiedExpiresAt) return 0;
  const start = new Date(verifiedAt).getTime();
  const end = new Date(verifiedExpiresAt).getTime();
  const now = Date.now();
  const total = end - start;
  const remaining = end - now;
  if (remaining <= 0) return 0;
  if (total <= 0) return 0;
  return Math.round((remaining / total) * 100);
}
