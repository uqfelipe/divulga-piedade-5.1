
# Remover Casts `as any` Restantes — Auditoria Completa

## Inventário dos 24 Arquivos com `as any`

Após leitura de todos os arquivos relevantes, os casts foram classificados em três grupos:

### Grupo 1 — Acionáveis (Corrigíveis sem risco) — FOCO DESTA TAREFA

| Arquivo | Cast | Correção |
|---|---|---|
| `useBusinessRating.tsx` | `ratings as any` | `as unknown as BusinessRatings` |
| `useBusinessProfile.tsx` | `data.ratings as any` | `as unknown as BusinessRatings` |
| `BusinessSection.tsx` | `business.ratings as any` | `as unknown as BusinessRatings` |
| `AllBusinesses.tsx` | `business.ratings as any` + `} as any` no return | Tipar `ratings` + remover cast do objeto |
| `DriverRatingSection.tsx` | `(supabase.rpc as any)('add_driver_rating')` e `('delete_driver_rating')` | Ambos estão tipados em `types.ts` → `supabase.rpc(...)` direto |
| `useDriverData.ts` | `(data as any).vehicle_plate`, `(data as any).cover_image`, `(data as any).ratings` | `drivers_public` tem todos esses campos em `types.ts` → acesso direto |

### Grupo 2 — Justificados (Manter com comentário, não há alternativa limpa)

| Arquivo | Cast | Motivo para manter |
|---|---|---|
| `useManageStore.ts` linha 213 | `info as any` em `updateStoreInfo` | `StoreBusiness` tem campos extras que o tipo `Update` do Supabase não inclui; necessário para desestruturação parcial |
| `useManageStore.ts` linha 340 | `{...data} as any` em `createBusiness` | `StoreBusiness.products` é `StoreProduct[]` mas o DB aceita `Json`; spread parcial necessita cast |
| `useManageStore.ts` linha 187 | `Infinity as any` em `duration` | `toast()` do shadcn não aceita `Infinity` no tipo; workaround documentado |
| `useManageStore.ts` linhas 137, 283, 302 | `products as any`, `newPhotos as any` | Tipo `Json` do Supabase não é compatível com arrays tipados sem cast; cast é necessário |
| `StickHeroGame.tsx` | `'game_advertisements' as any` | Tabela não está no schema gerado; cast intencional para tabela sem tipo |
| `MySellItems.tsx` | `sell_item_data as any` | Campo `Json` com estrutura variável; cast intencional |
| `PendingPaymentCard.tsx` | `payment.sell_item_data as any` | Mesmo caso — `Json` com estrutura variável |
| `CreateSellItem.tsx` | `location.state as any`, `sell_item_data as any` | State do React Router não é tipado; `Json` para DB update |
| `SellItemCard.tsx` | `item as any).seller_whatsapp` | Campo extra não no tipo base; acesso defensivo |
| `useReviewLikes.tsx` | `payload.new as any`, `payload.old as any` | Payload do Realtime é `Record<string,unknown>` — cast necessário |
| `useInstallPrompt.ts` | `window as any`, `navigator as any` | APIs de PWA não estão no `lib.dom.d.ts`; cast de API de plataforma |
| `useCartSound.ts` | `window as any).webkitAudioContext` | Prefixo webkit não está no DOM types; cast de API de plataforma |
| `main.tsx` | `window as any).requestIdleCallback` | Não está em todos os ambientes no DOM types |
| `AuthContext.tsx` | `{ ip_rede: ip } as any` | Campo `ip_rede` existe no DB mas não é aceito no tipo `Update<profiles>` do Supabase |
| `UserProfileByUsername.tsx` | `profile as any` | Adapter entre dois tipos de perfil; aceitável |
| `AdminDriverForm.tsx`, `DriverEditProfile.tsx` | `(data as any).cover_image` | Buscam de `drivers` (tabela privada), cujo tipo difere do `drivers_public` |
| `useSellItemReport.ts` | cast no select e no insert | Limitação de tipos gerados para `.select('*')` com RLS |

---

## Mudanças Técnicas por Arquivo

### 1. `src/hooks/useBusinessRating.tsx`

Substituir `ratings as any` por `as unknown as BusinessRatings`:

```ts
import type { BusinessRatings } from '@/types/business';

const ratings = businessData.ratings as unknown as BusinessRatings;
setAverageRating(ratings.average ?? 0);
setRatingsCount(ratings.count ?? 0);

if (user && ratings.reviews) {
  const userReview = ratings.reviews.find(review => review.user_id === user.id);
  // ...
}
```

O callback do `find` também perde seu `review: any` porque `BusinessReview` já tem `user_id: string`.

### 2. `src/hooks/useBusinessProfile.tsx` linha 68

```ts
// Antes:
const averageRating = (data.ratings as any)?.average || 0;

// Depois:
import type { BusinessRatings } from '@/types/business';
const ratings = data.ratings as unknown as BusinessRatings | null;
const averageRating = ratings?.average ?? 0;
```

### 3. `src/components/home/BusinessSection.tsx` linha 62

```ts
// Antes:
rating: (business.ratings as any)?.average || 0,

// Depois:
import type { BusinessRatings } from '@/types/business';
rating: (business.ratings as unknown as BusinessRatings | null)?.average ?? 0,
```

### 4. `src/pages/AllBusinesses.tsx` linha 68 e 75

```ts
// Antes:
rating: (business.ratings as any)?.average || 0,
...
} as any;

// Depois:
import type { BusinessRatings } from '@/types/business';
rating: (business.ratings as unknown as BusinessRatings | null)?.average ?? 0,
...
} satisfies HomeBusinessItem;
// ou simplesmente remover o `as any` do objeto — os campos já correspondem a HomeBusinessItem
```

### 5. `src/components/drivers/profile/DriverRatingSection.tsx` linhas 63 e 87

Ambos os RPCs estão tipados em `types.ts`:

```ts
// Antes:
const { error } = await (supabase.rpc as any)('add_driver_rating', { ... });
const { error } = await (supabase.rpc as any)('delete_driver_rating', { ... });

// Depois:
const { error } = await supabase.rpc('add_driver_rating', { ... });
const { error } = await supabase.rpc('delete_driver_rating', { ... });
```

### 6. `src/hooks/useDriverData.ts` linhas 139, 143, 154

`drivers_public` em `types.ts` **já contém** `vehicle_plate`, `cover_image` e `ratings` — os casts são desnecessários:

```ts
// Antes:
vehicle_plate: (data as any).vehicle_plate,
cover_image: (data as any).cover_image,
ratings: (data as any).ratings as DriverRatings | null,

// Depois:
vehicle_plate: data.vehicle_plate,
cover_image: data.cover_image,
ratings: data.ratings as unknown as DriverRatings | null,
```

---

## Arquivos Modificados

| Arquivo | Casts removidos |
|---|---|
| `src/hooks/useBusinessRating.tsx` | 1 cast `as any` + 1 `review: any` |
| `src/hooks/useBusinessProfile.tsx` | 1 cast `as any` |
| `src/components/home/BusinessSection.tsx` | 1 cast `as any` |
| `src/pages/AllBusinesses.tsx` | 2 casts `as any` |
| `src/components/drivers/profile/DriverRatingSection.tsx` | 2 casts `(supabase.rpc as any)` |
| `src/hooks/useDriverData.ts` | 3 casts `as any` |

Total: **10 casts removidos** nos 6 arquivos de maior impacto.

Os demais casts do Grupo 2 são mantidos pois refletem limitações reais dos tipos gerados (campos `Json`, APIs de plataforma sem tipos no DOM, tabelas sem schema).
