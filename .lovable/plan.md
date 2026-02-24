
## Remover chamadas `supabase.auth` e usar Clerk diretamente

### Contexto
O app ja usa Clerk como provedor de autenticacao, mas ainda existem chamadas residuais a `supabase.auth.*` em 9 arquivos. Essas chamadas precisam ser substituidas pelo AuthContext (que ja encapsula o Clerk) ou pelo Clerk diretamente.

### Arquivos que precisam ser alterados

| Arquivo | Chamada atual | Substituicao |
|---|---|---|
| `src/utils/cleanLogout.ts` | `supabase.auth.signOut()` | Remover essa chamada (o Clerk ja faz signOut no AuthContext) |
| `src/utils/sellItemImageUpload.ts` | `supabase.auth.getSession()` para obter `access_token` | Receber `access_token` como parametro da funcao, passado pelo chamador via AuthContext `session.access_token` |
| `src/hooks/useNews.tsx` | `supabase.auth.getUser()` para obter `user.id` | Usar `user.id` do AuthContext passado como parametro ou via hook |
| `src/hooks/useGameScore.tsx` | `supabase.auth.getUser()` | Usar `user` do AuthContext |
| `src/hooks/useBusinessAnalytics.tsx` | `supabase.auth.getSession()` | Usar `session` do AuthContext |
| `src/components/admin/AdminUsers.tsx` | `supabase.auth.getSession()` | Usar `session` do AuthContext |
| `src/hooks/useSellItems.tsx` | `supabase.auth.getUser()` (2 chamadas) | Usar `user` do AuthContext |
| `src/hooks/profile/useProfileEditActions.tsx` | `supabase.auth.updateUser()` | Remover (nao funciona com Third-Party Auth; o perfil ja e atualizado na tabela `profiles`) |
| `src/hooks/profile/useAccountActions.tsx` | `supabase.auth.getSession()` | Usar `session` do AuthContext |

### Detalhes tecnicos

**1. `cleanLogout.ts`** - Remover `supabase.auth.signOut()` pois com Third-Party Auth o Supabase nao gerencia sessoes. O logout do Clerk ja e feito no `AuthContext.handleSignOut()`.

**2. `sellItemImageUpload.ts`** - A funcao `uploadParaImgBBViaEdgeFunction` precisa do `access_token` para chamar a edge function. Alterar a assinatura para receber o token como parametro. Atualizar todos os chamadores para passar `session?.access_token`.

**3. `useNews.tsx`** - Substituir `supabase.auth.getUser()` por `user` do AuthContext (ja disponivel via `useAuth()`).

**4. `useGameScore.tsx`** - Mesmo padrao: usar `user` do AuthContext.

**5. `useBusinessAnalytics.tsx`** - Substituir `supabase.auth.getSession()` por `session` do AuthContext.

**6. `AdminUsers.tsx`** - Substituir `supabase.auth.getSession()` por `session` do AuthContext.

**7. `useSellItems.tsx`** - Substituir as 2 chamadas a `supabase.auth.getUser()` por `user` do AuthContext.

**8. `useProfileEditActions.tsx`** - Remover a chamada `supabase.auth.updateUser()` pois com Clerk o `auth.users` do Supabase nao e editavel diretamente. A atualizacao do nome ja e feita na tabela `profiles`.

**9. `useAccountActions.tsx`** - Substituir `supabase.auth.getSession()` por `session` do AuthContext.

### Resultado
Apos essas mudancas, nenhum arquivo do frontend usara `supabase.auth.*`. Toda autenticacao passara exclusivamente pelo Clerk via AuthContext.
