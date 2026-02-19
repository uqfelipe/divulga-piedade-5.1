
# Extração de Utilitários Centrais: `profileUtils.ts`

## Diagnóstico: o que está duplicado e onde

A auditoria do código identificou **duas funções duplicadas em 5 arquivos diferentes**:

### 1. `calculateAge(birthdayStr)` — duplicada em 3 lugares
| Arquivo | Linha | Variação |
|---|---|---|
| `src/pages/UserProfile.tsx` | 22 | `birthdayStr: string \| null` |
| `src/pages/UserProfileByUsername.tsx` | 63 | `birthdayStr: string \| null` |
| `src/components/profile/ProfileInfo.tsx` | 34 | `birthdayStr: string` |

As três implementações são **idênticas** — mesma lógica de split por `/`, parse de dia/mês/ano e cálculo por diferença de timestamps.

### 2. Verificação de completude do perfil — duplicada em 4 lugares com **campos diferentes**
| Arquivo | Campos verificados | Propósito |
|---|---|---|
| `src/pages/UserProfile.tsx` (linha 85) | name, whatsapp, city, neighborhood, bio, birthday, gender | Exibição de perfil público |
| `src/components/profile/ProfileInfo.tsx` (linha 53) | name, **cpf**, whatsapp, city, neighborhood, bio, birthday, gender | Alerta no próprio perfil (inclui CPF) |
| `src/pages/CreateSellItem.tsx` (linha 162) | name, whatsapp, city, neighborhood | Gate para criar anúncio |
| `src/pages/StickHeroGame.tsx` (linha 119) | whatsapp, city, **chave_pix** | Gate para jogar (campos mínimos do jogo) |

Cada contexto tem um conjunto diferente de campos — o que faz sentido semanticamente. A solução será criar **variantes nomeadas** em vez de uma função única com parâmetros ambíguos.

---

## Solução: `src/utils/profileUtils.ts`

O novo arquivo exportará:

```ts
// Reutilizável em qualquer lugar que precise calcular a idade
export function calculateAge(birthdayStr: string | null): number | null

// Variante 1: campos mínimos para funcionalidades públicas (perfil público)
export function isPublicProfileComplete(profile: ProfileLike): boolean
// Verifica: name, whatsapp, city, neighborhood, bio, birthday, gender

// Variante 2: campos completos do próprio perfil (inclui CPF)
export function isFullProfileComplete(profile: ProfileLike): boolean  
// Verifica: name, cpf, whatsapp, city, neighborhood, bio, birthday, gender

// Variante 3: campos mínimos para criar anúncio
export function isSellProfileComplete(profile: ProfileLike): boolean
// Verifica: name, whatsapp, city, neighborhood

// Variante 4: campos mínimos para jogar (já existe em StickHeroGame, será centralizada)
export function isGameProfileComplete(profile: ProfileLike): boolean
// Verifica: whatsapp, city, chave_pix
```

O tipo `ProfileLike` será uma interface leve com `Partial<>` dos campos relevantes, compatível com todos os perfis que já existem no projeto (`Profile`, objetos `displayProfile`, etc.).

---

## Arquivos que serão alterados

| Arquivo | Ação |
|---|---|
| `src/utils/profileUtils.ts` | **Criado** com as 5 funções utilitárias |
| `src/pages/UserProfile.tsx` | Remove `calculateAge` e `isProfileComplete` locais → importa `calculateAge` + `isPublicProfileComplete` |
| `src/pages/UserProfileByUsername.tsx` | Remove `calculateAge` local → importa `calculateAge` |
| `src/components/profile/ProfileInfo.tsx` | Remove `calculateAge` e `isProfileComplete` locais → importa `calculateAge` + `isFullProfileComplete` |
| `src/pages/CreateSellItem.tsx` | Remove bloco inline de requiredFields → importa `isSellProfileComplete` |
| `src/pages/StickHeroGame.tsx` | Remove `checkProfileCompletion` local → importa `isGameProfileComplete` |

---

## Estrutura do novo utilitário

```ts
// src/utils/profileUtils.ts

interface ProfileLike {
  name?: string | null;
  cpf?: string | null;
  whatsapp?: string | null;
  city?: string | null;
  neighborhood?: string | null;
  bio?: string | null;
  birthday?: string | null;
  gender?: string | null;
  chave_pix?: string | null;
}

const hasValue = (field: string | null | undefined) =>
  !!field && field.toString().trim() !== '';

export function calculateAge(birthdayStr: string | null): number | null {
  // implementação única compartilhada
}

export function isPublicProfileComplete(profile: ProfileLike): boolean {
  return [profile.name, profile.whatsapp, profile.city,
          profile.neighborhood, profile.bio, profile.birthday, profile.gender]
    .every(hasValue);
}

export function isFullProfileComplete(profile: ProfileLike): boolean {
  return [profile.name, profile.cpf, profile.whatsapp, profile.city,
          profile.neighborhood, profile.bio, profile.birthday, profile.gender]
    .every(hasValue);
}

export function isSellProfileComplete(profile: ProfileLike): boolean {
  return [profile.name, profile.whatsapp, profile.city, profile.neighborhood]
    .every(hasValue);
}

export function isGameProfileComplete(profile: ProfileLike): boolean {
  return [profile.whatsapp, profile.city, profile.chave_pix].every(hasValue);
}
```

---

## Benefícios

| Antes | Depois |
|---|---|
| Mesma lógica espalhada em 5 arquivos | 1 arquivo central — alteração em um único lugar |
| `calculateAge` com assinatura diferente em cada arquivo (`string` vs `string \| null`) | Assinatura unificada com `string \| null` (mais segura) |
| Verificação de completude inconsistente (cada arquivo escolhia seus campos) | Variantes nomeadas com propósitos claros e documentados |
| Risco de bugs divergentes ao alterar a lógica | Teste e manutenção centralizados |
