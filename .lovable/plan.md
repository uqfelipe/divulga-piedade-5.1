
# Corrigir Erros de Login - Remover chamadas `supabase.auth.*` residuais

## Problema identificado

O login com Clerk funciona (o Clerk autentica e gera o JWT), mas **7 arquivos** ainda chamam `supabase.auth.*` diretamente, o que **falha** porque com Third-Party Auth nao existe sessao Supabase -- so existe o token JWT do Clerk injetado via `accessToken`.

Chamadas como `supabase.auth.getUser()`, `supabase.auth.getSession()`, `supabase.auth.updateUser()` e `supabase.auth.signOut()` retornam `null` ou erros, quebrando funcionalidades criticas.

## Arquivos com erro e correcoes

### 1. `src/utils/cleanLogout.ts` (CRITICO)
- **Linha 23**: `supabase.auth.signOut()` -- nao funciona com Third-Party Auth
- **Correcao**: Remover essa chamada. O logout ja e feito pelo Clerk no `AuthContext.handleSignOut`

### 2. `src/hooks/useGameScore.tsx` (CRITICO)
- **Linha 12**: `supabase.auth.getUser()` para obter `user.id`
- **Correcao**: Usar `useAuth()` do contexto para obter o `user.id` do Clerk

### 3. `src/hooks/useNews.tsx` (CRITICO)
- **Linhas 60 e 124**: `supabase.auth.getUser()` para obter `user.id`
- **Correcao**: Receber `userId` como parametro ou usar `useAuth()` no nivel do hook

### 4. `src/hooks/useSellItems.tsx` (CRITICO)
- **Linhas 302 e 394**: `supabase.auth.getUser()` para obter `user.id`
- **Correcao**: Usar `useAuth()` do contexto

### 5. `src/hooks/profile/useProfileEditActions.tsx` (CRITICO)
- **Linha 168**: `supabase.auth.updateUser({ data: { name } })` -- atualiza metadados no Supabase Auth que nao existe mais
- **Correcao**: Remover essa chamada. O nome do usuario e gerenciado na tabela `profiles` do Supabase, nao no Auth

### 6. `src/components/admin/AdminUsers.tsx` (CRITICO)
- **Linha 118**: `supabase.auth.getSession()` para obter `session.access_token` para Authorization header
- **Correcao**: Obter o token do Clerk via `window.Clerk?.session?.getToken()` e usar como Bearer token

### 7. `src/hooks/profile/useAccountActions.tsx` (CRITICO)
- **Linha 38**: `supabase.auth.getSession()` para obter token de autorizacao
- **Correcao**: Obter o token do Clerk via `window.Clerk?.session?.getToken()`

## Resumo das correcoes

Todas as chamadas a `supabase.auth.*` no frontend serao substituidas por:

```text
supabase.auth.getUser()      -->  useAuth().user  (do Clerk)
supabase.auth.getSession()   -->  window.Clerk?.session?.getToken()  (para Bearer tokens)
supabase.auth.updateUser()   -->  Remover (usar update na tabela profiles)
supabase.auth.signOut()      -->  Remover (ja feito pelo Clerk)
```

## Detalhes tecnicos

- O `accessToken` callback no cliente Supabase ja injeta o JWT do Clerk em TODAS as requisicoes PostgREST (select, insert, update, delete, rpc). Isso significa que `auth.uid()` funciona corretamente nas RLS policies
- Para edge functions que precisam de `Authorization: Bearer <token>`, o token sera obtido diretamente do Clerk SDK
- O `supabase.functions.invoke()` ja inclui automaticamente o token via o client, entao na maioria dos casos nao e necessario passar headers manualmente

## Checklist de validacao

1. Login com Google via Clerk -- redireciona, autentica, provisiona perfil via `get_my_uid()`
2. Login com email/senha via Clerk -- funciona com `signIn.create()`
3. Logout -- limpa estado Clerk sem chamar `supabase.auth.signOut()`
4. Salvar pontuacao do jogo -- usa `user.id` do contexto
5. Criar/editar noticias -- usa `user.id` do contexto
6. Atualizar/ocultar itens de venda -- usa `user.id` do contexto
7. Editar perfil -- atualiza apenas tabela `profiles`, sem `supabase.auth.updateUser()`
8. Deletar conta -- obtem token do Clerk para Authorization header
9. Admin deletar usuario -- obtem token do Clerk para Authorization header
