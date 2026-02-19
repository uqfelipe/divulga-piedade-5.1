
# Refatoração: useUserProfile.tsx → React Query

## Por que refatorar?

O hook atual usa `useState` + `useEffect` manualmente para gerenciar estado de dados assíncronos. Isso cria três problemas:

1. **Sem cache**: toda navegação para um perfil busca os dados do zero no Supabase, mesmo que o usuário acabou de visitar.
2. **Sem deduplicação**: se o componente re-renderizar, o `useEffect` pode disparar buscas duplicadas.
3. **Inconsistência**: todos os outros hooks de dados do projeto (`useProfileData`, `UserProfileByUsername`, `useProfiles`, etc.) usam `useQuery` — este é o único que ainda usa o padrão manual.

## O que vai mudar

### Hook: `src/hooks/useUserProfile.tsx`

**Antes**: 1 `useState` por variável + 1 `useEffect` com fetch manual + `try/catch` + `finally`.

**Depois**: 2 chamadas `useQuery` encadeadas (a segunda depende do resultado da primeira, usando `enabled: !!profileData?.id`), mais o canal realtime de `postgres_changes` movido para um `useEffect` separado e enxuto que apenas invalida o cache do React Query quando recebe um UPDATE — em vez de chamar `setProfile` diretamente.

A interface de retorno **permanece idêntica** (`profile`, `sellItems`, `loading`, `error`) para que `UserProfile.tsx` não precise de nenhuma alteração.

### Estrutura do novo hook

```
useQuery #1 — queryKey: ['user-profile-by-id', userId]
  → busca profiles WHERE id = userId AND is_hidden = false
  → retorna: Profile | null

useQuery #2 — queryKey: ['user-profile-sell-items', userId]
  → enabled: somente se profile foi encontrado (!!profile)
  → busca sell_items WHERE seller_id = userId AND is_active = true
  → aplica o processamento de item_type e date (já existente)
  → retorna: SellItem[]

useEffect (realtime) — separado e enxuto
  → cria canal Supabase para UPDATE em profiles WHERE id = userId
  → ao receber payload: chama queryClient.invalidateQueries(['user-profile-by-id', userId])
  → cleanup: removeChannel
```

### Retorno compatível

O hook continuará exportando o mesmo contrato:
```ts
return {
  profile,    // data da query #1
  sellItems,  // data da query #2
  loading,    // isLoading da query #1 || isLoading da query #2
  error,      // error da query #1 || error da query #2 (como Error | null)
}
```

Isso garante **zero mudanças** em `UserProfile.tsx` — o componente consumidor não precisa saber que o hook foi refatorado.

## Benefícios após a mudança

| Aspecto | Antes | Depois |
|---|---|---|
| Cache | Nenhum — rebusca sempre | 5 min de cache (padrão React Query) |
| Navegação rápida | Re-fetch completo | Dados servidos do cache instantaneamente |
| Realtime | Atualiza estado local direto | Invalida o cache → React Query re-busca |
| Tratamento de erro | `catch` manual + `toast` | `error` do `useQuery` (sem toast redundante) |
| Consistência do projeto | Único hook manual | Igual aos demais hooks de dados |
| Limpeza de recursos | Cleanup no `useEffect` | `useEffect` limpo só para o canal realtime |

## Arquivos que serão alterados

| Arquivo | Ação |
|---|---|
| `src/hooks/useUserProfile.tsx` | Refatorado para `useQuery` |

Nenhum outro arquivo será alterado. A interface de retorno é preservada.
