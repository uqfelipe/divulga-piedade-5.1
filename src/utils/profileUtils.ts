/**
 * Utilitários centrais para perfil de usuário.
 *
 * Concentra funções duplicadas que antes existiam em múltiplos arquivos:
 * - calculateAge     → era duplicada em UserProfile, UserProfileByUsername e ProfileInfo
 * - isPublicProfileComplete  → era duplicada em UserProfile
 * - isFullProfileComplete    → era duplicada em ProfileInfo (inclui CPF)
 * - isSellProfileComplete    → era duplicada em CreateSellItem
 * - isGameProfileComplete    → era duplicada em StickHeroGame
 */

import { hasCityValue } from './cityHelpers';

export interface ProfileLike {
  name?: string | null;
  cpf?: string | null;
  whatsapp?: string | null;
  city?: unknown;
  neighborhood?: string | null;
  bio?: string | null;
  birthday?: string | null;
  gender?: string | null;
  chave_pix?: string | null;
}

const hasValue = (field: string | null | undefined): boolean =>
  !!field && field.toString().trim() !== '';

/**
 * Calcula a idade em anos a partir de uma string no formato DD/MM/YYYY.
 * Retorna null se a string for inválida ou nula.
 */
export function calculateAge(birthdayStr: string | null): number | null {
  if (!birthdayStr) return null;

  const parts = birthdayStr.split('/');
  if (parts.length !== 3) return null;

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);

  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;

  const birthday = new Date(year, month - 1, day);
  const ageDifMs = Date.now() - birthday.getTime();
  const ageDate = new Date(ageDifMs);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
}

/**
 * Verifica se o perfil público tem os campos mínimos preenchidos.
 * Usado em: UserProfile (perfil de terceiros)
 * Campos: name, whatsapp, city, neighborhood, bio, birthday, gender
 */
export function isPublicProfileComplete(profile: ProfileLike): boolean {
  return [
    profile.name,
    profile.whatsapp,
    profile.neighborhood,
    profile.bio,
    profile.birthday,
    profile.gender,
  ].every(hasValue) && hasCityValue(profile.city);
}

/**
 * Verifica se o perfil completo do próprio usuário está preenchido (inclui CPF).
 * Usado em: ProfileInfo (alerta de perfil incompleto no próprio perfil)
 * Campos: name, cpf, whatsapp, city, neighborhood, bio, birthday, gender
 */
export function isFullProfileComplete(profile: ProfileLike): boolean {
  return [
    profile.name,
    profile.cpf,
    profile.whatsapp,
    profile.neighborhood,
    profile.bio,
    profile.birthday,
    profile.gender,
  ].every(hasValue) && hasCityValue(profile.city);
}

/**
 * Verifica se o perfil tem os campos mínimos para criar um anúncio.
 * Usado em: CreateSellItem
 * Campos: name, whatsapp, city, neighborhood
 */
export function isSellProfileComplete(profile: ProfileLike): boolean {
  return [
    profile.name,
    profile.whatsapp,
    profile.neighborhood,
  ].every(hasValue) && hasCityValue(profile.city);
}

/**
 * Verifica se o perfil tem os campos mínimos para jogar.
 * Usado em: StickHeroGame
 * Campos: whatsapp, city, chave_pix
 */
export function isGameProfileComplete(profile: ProfileLike): boolean {
  return [profile.whatsapp, profile.chave_pix].every(hasValue) && hasCityValue(profile.city);
}
