

## Migrar para Supabase Third-Party Auth com Clerk

### O que muda
Atualmente, o sistema usa uma "ponte" (Edge Function `clerk-auth-bridge`) que cria sessoes Supabase tradicionais a partir de tokens do Clerk. Com a integracao nativa Third-Party Auth (ja ativada no dashboard), o Supabase aceita tokens do Clerk diretamente, eliminando a necessidade da ponte.

### Risco importante: usuarios existentes
Usuarios criados pela ponte antiga possuem UUIDs do Supabase vinculados aos seus dados (perfis, itens, avaliacoes, etc.). Com Third-Party Auth, o Supabase pode criar NOVOS UUIDs para esses usuarios ao receber tokens do Clerk pela primeira vez. Isso pode causar perda de vinculo com dados existentes. Para mitigar, a ponte sera mantida apenas para o signup (criacao de usuario no Clerk), e o login continuara usando `signInWithPassword` no Supabase com senha deterministica, garantindo compatibilidade.

**Abordagem hibrida escolhida:** Usar `accessToken` do Clerk no Supabase client para que as requisicoes sejam autenticadas nativamente, mas manter o fluxo de criacao de usuario via bridge para preservar os UUIDs existentes.

### Arquivos afetados

**1. `src/integrations/supabase/client.ts`**
- Adicionar suporte a `accessToken` com um padrao de setter
- Exportar funcao `setAccessTokenProvider` para que o AuthContext configure o provider
- O client continuara sendo singleton, sem quebrar os 72+ imports existentes

```text
let getAccessToken: (() => Promise<string | null>) | null = null;

export function setAccessTokenProvider(fn: () => Promise<string | null>) {
  getAccessToken = fn;
}

export const supabase = createClient(URL, KEY, {
  accessToken: async () => getAccessToken ? await getAccessToken() : null,
});
```

**2. `src/contexts/AuthContext.tsx`**
- Chamar `setAccessTokenProvider` com `getClerkToken()` no inicio do provider
- Remover toda a logica de `bridgeToSupabase` e `callClerkBridge`
- Remover `scheduleTokenRefresh` e `refreshTimerRef`
- O estado `user` e `session` passa a vir do Clerk (`isSignedIn`, `clerkUser`)
- Manter `signUpWithEmail` chamando a edge function `clerk-signup`
- Apos signup, usar `signIn.create` do Clerk para estabelecer sessao
- `signInWithEmailPassword` continua usando `signIn.create` do Clerk (ja funciona)
- Remover import de `User` e `Session` do Supabase (usar dados do Clerk)
- Para obter o userId do Supabase (necessario para queries), fazer `supabase.auth.getUser()` uma vez apos login

**3. `supabase/functions/clerk-signup/index.ts`**
- Simplificar: apenas criar usuario no Clerk via Backend API
- Remover a parte de bridge/signInWithPassword do Supabase
- O Supabase criara o usuario automaticamente via Third-Party Auth quando o frontend fizer a primeira request

**4. `supabase/functions/clerk-auth-bridge/index.ts`**
- Pode ser removida (nao sera mais necessaria)

**5. Ajustes no AuthContext - interface**
- O tipo `user` muda de `User` (Supabase) para um objeto simplificado com `id` (UUID do Supabase) e dados do Clerk
- Hooks que usam `user?.id` continuarao funcionando desde que o `id` seja o UUID do Supabase obtido via `getUser()`

### Fluxo novo

```text
Login (email/social):
  Clerk autentica -> accessToken callback ativo
  -> Supabase recebe JWT do Clerk nativamente
  -> auth.uid() funciona nas RLS policies

Signup:
  clerk-signup cria usuario no Clerk
  -> Frontend faz signIn via Clerk SDK
  -> accessToken callback ativo
  -> Primeira request ao Supabase cria usuario automaticamente
  -> handle_new_user trigger cria o perfil
```

### Secao tecnica

- A opcao `accessToken` do `createClient` esta disponivel na versao 2.95.3+ do `@supabase/supabase-js`
- Com Third-Party Auth, `auth.uid()` no Postgres retorna o UUID do Supabase (nao o Clerk user ID)
- `onAuthStateChange` pode nao disparar eventos `SIGNED_IN` com Third-Party Auth; o estado de auth sera derivado do Clerk
- A funcao `updateUserIP` sera chamada quando o Clerk confirmar login, usando o userId obtido via `getUser()`
- As RLS policies existentes usando `auth.uid()` continuam funcionando sem alteracao

