

# Migrar para Third-Party Auth nativo do Supabase com Clerk

## O que muda

Atualmente o sistema usa uma "ponte" complexa (`clerk-auth-bridge`) que:
1. Recebe o JWT do Clerk
2. Cria/encontra um usuario no Supabase Auth
3. Gera uma senha deterministica
4. Faz `signInWithPassword` para obter tokens Supabase
5. Retorna os tokens para o frontend usar com `setSession()`

Com o Third-Party Auth nativo do Supabase (ja configurado no dashboard), tudo isso e substituido por uma unica linha: o cliente Supabase busca o token do Clerk automaticamente via callback `accessToken`.

## Alteracoes

### 1. Cliente Supabase - Injetar token do Clerk
**Arquivo: `src/integrations/supabase/client.ts`**

- Adicionar a opcao `accessToken` ao criar o cliente Supabase
- Esta funcao async busca o token do Clerk via `window.Clerk?.session?.getToken()` ou retorna `null` se nao autenticado
- O Supabase valida o JWT do Clerk diretamente (configurado no dashboard)
- Remover a configuracao `auth` antiga (`storage`, `persistSession`, `autoRefreshToken`) pois nao se usa mais Supabase Auth

### 2. AuthContext - Simplificar drasticamente
**Arquivo: `src/contexts/AuthContext.tsx`**

- Remover toda a funcao `callClerkBridge` e o import dela
- Remover `bridgeToSupabase` e `bridgingRef`
- Remover toda a logica de `supabase.auth.onAuthStateChange` e `supabase.auth.getSession` (nao existe mais sessao Supabase)
- O estado `user` e `session` passam a ser derivados do Clerk diretamente
- Manter `signInWithOAuth`, `signInWithEmailPassword`, `signUpWithEmail` que usam o Clerk SDK
- Manter `resetPassword` e `updatePassword`
- Adaptar `signOut` para so chamar `clerkSignOut()` (sem Supabase Auth)
- O `user` exposto no contexto sera construido a partir do `clerkUser` (nao mais do Supabase `User`)
- Provisionar perfil via RPC `get_my_uid()` apos login (ja existente)

### 3. Deletar a Edge Function `clerk-auth-bridge`
**Arquivo: `supabase/functions/clerk-auth-bridge/index.ts`**

- Deletar o arquivo e a pasta
- Remover entrada do `supabase/config.toml`
- Fazer undeploy da funcao no Supabase

### 4. Adaptar componentes que usam `user.id` ou `session`
- Verificar que `user.id` continua funcionando (sera o Clerk user ID, que o Supabase mapeia via `auth.uid()` no Third-Party Auth)
- O tipo `User` do Supabase nao sera mais usado; criar uma interface simples `AppUser` com `id`, `email`, `name`, `avatarUrl`

### 5. Tipo do usuario no contexto
A interface `AuthContextType` muda:
- `user` passa de `User` (Supabase) para um tipo custom `AppUser`
- `session` e removido (nao existe mais sessao Supabase gerenciada manualmente)
- Os componentes que usam `user.id` continuarao funcionando pois o ID sera o `sub` do Clerk JWT

## Detalhes tecnicos

O cliente Supabase ficara assim:

```text
createClient(SUPABASE_URL, SUPABASE_KEY, {
  accessToken: async () => {
    // Busca o token JWT do Clerk para a sessao atual
    const token = await window.Clerk?.session?.getToken();
    return token ?? null;
  }
})
```

O `auth.uid()` no Supabase retornara o `sub` do JWT do Clerk (o Clerk User ID), entao as RLS policies e funcoes como `get_my_uid()` continuarao funcionando.

### Impacto no perfil do usuario
O trigger `handle_new_user` que cria perfis no `auth.users` NAO sera mais disparado (pois nao existe mais criacao de usuario no Supabase Auth). O provisionamento do perfil ja e feito via `get_my_uid()` RPC no primeiro acesso, conforme a memoria do projeto.

### Arquivos impactados indiretamente
- Qualquer componente que faz `const { user, session } = useAuth()` e usa `session` precisara ser verificado
- `ProtectedRoute` usa `user` - continuara funcionando
- Hooks que usam `user.id` - continuarao funcionando

