

# Plano: Edge Function Ponte Auth0 → Supabase Auth

## Resumo

Criar uma edge function (`auth0-bridge`) que recebe o token JWT do Auth0, valida-o, e usa a Supabase Admin API para criar/encontrar o usuario correspondente no Supabase Auth. O frontend recebe de volta uma sessao Supabase nativa, fazendo com que `auth.uid()` retorne um UUID valido e todo o RLS funcione normalmente.

## Como funciona

```text
+----------+      Auth0 JWT       +-----------------+     Admin API     +---------------+
| Frontend | ------------------> | auth0-bridge    | ----------------> | Supabase Auth |
|          | <------------------ | (edge function) | <---------------- |               |
|          |   Supabase session   |                 |   access_token    |               |
+----------+                      +-----------------+   refresh_token   +---------------+
```

1. Usuario faz login via Auth0 (ja funciona)
2. Frontend pega o token Auth0 e chama `auth0-bridge`
3. A edge function valida o JWT do Auth0 via JWKS
4. Busca/cria usuario no Supabase Auth usando `admin.createUser` ou `admin.listUsers`
5. Gera token de sessao com `admin.generateLink` (magic link) ou cria sessao direta
6. Retorna `access_token` + `refresh_token` ao frontend
7. Frontend usa `supabase.auth.setSession()` com os tokens
8. A partir dai, `auth.uid()` retorna UUID e RLS funciona

## Detalhes Tecnicos

### 1. Edge Function `auth0-bridge`

**Arquivo:** `supabase/functions/auth0-bridge/index.ts`

**Logica:**
- Recebe `POST` com `{ auth0Token }` no body
- Valida o JWT do Auth0 usando a JWKS URL (`https://divulgapiedade.us.auth0.com/.well-known/jwks.json`)
- Extrai `sub`, `email`, `name`, `picture` do token
- Usa service role para buscar usuario existente por email em `auth.users`
- Se nao existir, cria com `adminClient.auth.admin.createUser({ email, email_confirm: true, user_metadata: { name, picture, auth0_sub } })`
- Gera link de login com `adminClient.auth.admin.generateLink({ type: 'magiclink', email })`
- Ou usa a abordagem de criar usuario com senha aleatoria e fazer `signInWithPassword` internamente
- Retorna `{ access_token, refresh_token, user }` ao frontend

**Config (config.toml):** `verify_jwt = false` (validacao manual do Auth0 JWT)

### 2. Alteracoes no Frontend

**`src/integrations/supabase/client.ts`:**
- Remover o `accessToken` callback (voltar ao padrao do Supabase Auth nativo)
- O cliente usara a sessao nativa do Supabase

**`src/contexts/AuthContext.tsx`:**
- Apos Auth0 autenticar, chamar a edge function `auth0-bridge` com o token
- Usar `supabase.auth.setSession()` com os tokens retornados
- O `user.id` agora sera o UUID do Supabase (nao o `sub` do Auth0)
- Manter listener `onAuthStateChange` para gerenciar estado
- Atualizar `updateUserIP` para usar o UUID correto

### 3. Mapeamento de usuarios existentes

- A bridge usa o **email** como chave de mapeamento
- Se ja existe um usuario no Supabase Auth com aquele email, reutiliza
- Se nao existe, cria novo
- O `handle_new_user` trigger existente cria automaticamente o perfil na tabela `profiles`

### 4. Nenhuma alteracao no banco de dados

- Nao e necessario mudar tabelas, RLS policies, views ou functions
- `auth.uid()` volta a retornar UUID nativo do Supabase
- Todas as policies existentes continuam funcionando

### 5. Seguranca

- O token Auth0 e validado criptograficamente via JWKS antes de qualquer acao
- A edge function usa service role internamente (nunca exposto ao frontend)
- O frontend so recebe tokens Supabase nativos
- Senhas dos usuarios-ponte sao aleatorias e nao acessiveis

### Ordem de implementacao

1. Criar edge function `auth0-bridge`
2. Adicionar `[functions.auth0-bridge] verify_jwt = false` ao config.toml
3. Atualizar `src/integrations/supabase/client.ts` — remover accessToken callback
4. Atualizar `src/contexts/AuthContext.tsx` — chamar bridge apos Auth0 login e usar `setSession`
5. Testar fluxo completo de login

