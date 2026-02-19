
# Auditoria Completa da Base de Codigo

## 1. Codigos Obsoletos ou Nao Utilizados

### CRITICO - Sistema de Posts (Residuo de versao antiga)

O sistema de posts foi removido da UI, mas seus residuos permanecem em varios arquivos:

| Arquivo / Codigo | Problema |
|---|---|
| `src/hooks/reactions/useHandleReaction.ts` | Hook inteiro opera sobre tabela `post_reactions` - nao e importado em nenhum lugar |
| `src/hooks/reactions/useFetchReactions.ts` | Hook inteiro opera sobre tabela `post_reactions` - nao e importado em nenhum lugar |
| `src/hooks/reactions/types.ts` | Tipos de reacoes para posts - usado apenas pelos hooks orfaos acima |
| `src/hooks/realtime/useConsolidatedRealtime.ts` linhas 31-39 | Subscription realtime para tabela `posts` - sistema removido |
| `src/hooks/realtime/useConsolidatedRealtime.ts` funcao `useRealtimePostComments` (linhas 174-207) | Hook para comments de posts - nao e importado em nenhum lugar |
| `src/integrations/supabase/functions.ts` | Arquivo inteiro: declaracoes de RPC para polls (`get_poll_votes_for_post`, `check_user_vote`, `update_poll_vote`, `insert_poll_vote`) - nenhuma e chamada |
| `src/hooks/useUserProfile.tsx` | Interface `UserProfileData` inclui campo `posts: any[]` e retorna `posts: []` sempre vazio |
| `src/pages/UserProfile.tsx` | Importa e usa `posts` do hook (sempre array vazio), passa `posts.length` para `ProfileStats` |
| `src/components/profile/ProfileStats.tsx` | Recebe e exibe `postsCount` que sera sempre 0 |
| `src/pages/Favorites/components/EmptyState.tsx` | Case `"posts"` no switch - aba de posts favoritos que nao existe mais |
| `src/components/profile/DeleteAccountDialog.tsx` | Texto menciona "posts, comentarios" em mensagem de exclusao |

### CRITICO - Componente orfao

| Arquivo | Problema |
|---|---|
| `src/components/profile/GameProfileSection.tsx` | Componente completo que nunca e importado por nenhum arquivo |
| `src/hooks/useGamePlayers.tsx` | Hook nunca importado por nenhum arquivo |
| `src/hooks/common/useProfilesEnrichment.tsx` | Hook nunca importado - era usado pelo sistema de posts |

### MEDIO - Tipos nao utilizados

| Arquivo | Problema |
|---|---|
| `src/types/common.ts` | Arquivo inteiro nao importado: `FilterSortOption`, `PaginationOptions`, `SearchOptions` nao usados |
| `src/types/game.ts` | Interface `Game` nunca importada |
| `src/types/profile.ts` | Interface `Profile` nao e importada (o codigo usa `Profile` de `useProfileData.tsx`); `ProfileEnrichmentData` so e usado pelo hook orfao `useProfilesEnrichment` |

### BAIXO - Arquivo de configuracao orfao

| Arquivo | Problema |
|---|---|
| `capacitor.config.json` | Configuracao do Capacitor, mas nenhum codigo fonte referencia Capacitor |

---

## 2. Residuos de Banco de Dados

### MEDIO - Tabelas do sistema de posts ainda existem

As tabelas `posts`, `post_comments`, `post_reactions`, `post_reports`, `poll_votes` ainda existem no banco e sao referenciadas nos types gerados (`src/integrations/supabase/types.ts`), mas nao ha UI para utiliza-las.

---

## 3. Qualidade de Codigo

### Console.log / console.error

- **OK**: `console.log` aparece apenas no logger centralizado e no `reportWebVitals` (apenas em DEV).
- **OK**: `console.error` aparece apenas no logger, ErrorBoundary e IndexedDB (usos justificados).
- **Nenhum** TODO, FIXME, HACK ou codigo comentado encontrado.

### Separacao de responsabilidades

- **Boa estrutura geral**: hooks separados de componentes, contexts para estado global, utils para funcoes puras.
- **Observacao menor**: `src/hooks/useUserProfile.tsx` mistura fetch de profile + fetch de sell items no mesmo hook, mas e aceitavel.

---

## 4. Prioridade de Correcoes

### CRITICO (remover imediatamente - codigo morto que aumenta bundle)

1. **Remover `src/hooks/reactions/useHandleReaction.ts`** - orfao
2. **Remover `src/hooks/reactions/useFetchReactions.ts`** - orfao
3. **Remover `src/hooks/reactions/types.ts`** - orfao (a pasta `reactions/` ficara apenas com `useSellItemReport.ts`, mover para `src/hooks/`)
4. **Remover `src/integrations/supabase/functions.ts`** - arquivo inteiro orfao
5. **Remover `src/hooks/common/useProfilesEnrichment.tsx`** - orfao
6. **Remover `src/hooks/useGamePlayers.tsx`** - orfao
7. **Remover `src/components/profile/GameProfileSection.tsx`** - orfao
8. **Limpar subscription de `posts` em `useConsolidatedRealtime.ts`** (linhas 31-39)
9. **Remover funcao `useRealtimePostComments`** do mesmo arquivo

### MEDIO (limpeza de tipos e referencias)

10. **Remover `src/types/common.ts`** - nao utilizado
11. **Remover `src/types/game.ts`** - nao utilizado
12. **Limpar `src/types/profile.ts`** - remover `ProfileEnrichmentData` (e possivelmente o arquivo todo se `Profile` nao for usada)
13. **Remover campo `posts` de `useUserProfile.tsx`** e referencia em `UserProfile.tsx`
14. **Remover `postsCount` de `ProfileStats.tsx`**
15. **Remover case `"posts"` de `Favorites/EmptyState.tsx`**
16. **Atualizar texto de `DeleteAccountDialog.tsx`** removendo mencao a "posts"

### OPCIONAL (melhorias cosmeticas)

17. **Remover `capacitor.config.json`** se nao ha plano de usar Capacitor
18. **Mover `useSellItemReport.ts`** para fora da pasta `reactions/` apos esvazia-la
19. **Remover invalidacao de `game-players-count`** no realtime (linha 103) ja que o hook correspondente foi removido

---

## 5. Resumo

| Categoria | Quantidade |
|---|---|
| Arquivos completamente orfaos | 7 |
| Funcoes/exports orfaos dentro de arquivos | 4 |
| Tipos nao utilizados | 5+ |
| Referencias a sistema removido (posts) | 8+ locais |
| Problemas de console.log/codigo comentado | 0 |
| Problemas de arquitetura/separacao | Nenhum critico |

A maior parte do codigo morto vem do **sistema de posts** que foi removido mas cujos hooks, realtime subscriptions e tipos ainda persistem. A limpeza desses itens reduzira o bundle size e a complexidade do projeto.
