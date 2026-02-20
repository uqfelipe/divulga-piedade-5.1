
# Remover Casts `as any` nas Chamadas RPC

## Diagnóstico

O `types.ts` já possui tipagem completa para todos os RPCs usados nos dois arquivos:

| RPC | Tipado em `types.ts`? |
|---|---|
| `add_business_rating` | Sim — `p_business_id: number`, `p_user_id: string`, `p_rating: number`, `p_comment?: string` |
| `delete_business_rating` | Sim — `p_business_id: number`, `p_user_id: string` |
| `respond_to_business_review` | Sim — `p_business_id: number`, `p_review_id: string`, `p_response: string` |
| `update_business_review_response` | Sim — `p_business_id: number`, `p_review_id: string`, `p_response: string` |
| `delete_business_review_response` | Sim — `p_business_id: number`, `p_review_id: string` |
| `can_edit_business` | Sim — `p_business_id: number`, retorna `boolean` |

O único problema é o padrão `(supabase.rpc as any)(...)`, que descarta toda essa informação de tipo. A correção é direta: substituir por `supabase.rpc(...)`.

Há também um cast residual `data?.ratings as any` em `getBusinessAverageRating` que pode ser substituído por um acesso tipado mais seguro usando a interface `BusinessRatings` já existente no projeto.

## Mudanças por Arquivo

### `src/utils/ratingActions.ts`

Remover `as any` em 2 chamadas RPC:

```ts
// Antes:
const { error } = await (supabase.rpc as any)('add_business_rating', { ... });
const { error } = await (supabase.rpc as any)('delete_business_rating', { ... });

// Depois:
const { error } = await supabase.rpc('add_business_rating', { ... });
const { error } = await supabase.rpc('delete_business_rating', { ... });
```

Também remover o `as any` em `getBusinessAverageRating`, tipando corretamente o campo `ratings`:

```ts
// Antes:
const ratings = data?.ratings as any;
return ratings?.average || 0;

// Depois:
import type { BusinessRatings } from '@/types/business';
const ratings = data?.ratings as BusinessRatings | null;
return ratings?.average ?? 0;
```

### `src/utils/businessResponseActions.ts`

Remover `as any` em 4 chamadas RPC:

```ts
// Antes:
await (supabase.rpc as any)('respond_to_business_review', { ... });
await (supabase.rpc as any)('update_business_review_response', { ... });
await (supabase.rpc as any)('delete_business_review_response', { ... });
const { data } = await (supabase.rpc as any)('can_edit_business', { ... });

// Depois:
await supabase.rpc('respond_to_business_review', { ... });
await supabase.rpc('update_business_review_response', { ... });
await supabase.rpc('delete_business_review_response', { ... });
const { data } = await supabase.rpc('can_edit_business', { ... });
```

## Arquivos Modificados

| Arquivo | Mudança |
|---|---|
| `src/utils/ratingActions.ts` | Remover 2 casts `as any` nos RPCs; tipar `ratings` com `BusinessRatings` |
| `src/utils/businessResponseActions.ts` | Remover 4 casts `as any` nos RPCs |

## Benefícios

- Erros de nome de parâmetro RPC (ex: `p_bussiness_id` em vez de `p_business_id`) serão capturados em build, não em runtime
- O retorno de `can_edit_business` será inferido como `boolean` sem cast manual
- TypeScript alertará se algum parâmetro obrigatório for omitido
