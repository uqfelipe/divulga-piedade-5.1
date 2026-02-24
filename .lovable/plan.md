

## Cadastro direto sem interface do Clerk

### Problema atual
Quando um novo usuario se cadastra, o sistema usa `signUp.create()` do SDK frontend do Clerk, que pode:
- Exigir verificacao de email (tela intermediaria)
- Mostrar formularios padrao do Clerk
- Bloquear o fluxo com "missing_requirements"

### Solucao
Criar uma Edge Function que usa a **API Backend do Clerk** para criar o usuario diretamente (com email ja confirmado), e em seguida fazer o bridge para o Supabase, retornando os tokens de sessao prontos para uso.

### Arquivos afetados

**1. Nova Edge Function: `supabase/functions/clerk-signup/index.ts`**
- Recebe: `email`, `password`, `name` (e opcionalmente `avatarUrl`)
- Usa a Clerk Backend API (`POST https://api.clerk.com/v1/users`) com `CLERK_SECRET_KEY` para criar o usuario com `skip_password_checks: false` e sem necessidade de verificacao de email
- Apos criar o usuario no Clerk, chama a logica do `clerk-auth-bridge` internamente para gerar a sessao Supabase (senha deterministica + signInWithPassword)
- Retorna `access_token`, `refresh_token`, `expires_in`, `user_id`

**2. Alterar: `src/contexts/AuthContext.tsx`**
- Modificar `signUpWithEmail` para chamar a nova Edge Function `clerk-signup` ao inves de usar `signUp.create()` do SDK
- O retorno ja contem os tokens Supabase, entao basta chamar `supabase.auth.setSession()` diretamente
- Remover dependencia de `useSignUp` do Clerk para o cadastro por email

**3. Alterar: `src/hooks/auth/useSignupForm.ts`**
- Remover a logica de espera de 3 segundos pelo bridge (`await new Promise(resolve => setTimeout(resolve, 3000))`)
- Passar `name` para `signUpWithEmail` para que a Edge Function receba o nome
- Ajustar para receber o `user_id` diretamente da resposta do signup (sem precisar buscar via `getSession`)

**4. Alterar: `supabase/config.toml`**
- Adicionar `clerk-signup` na lista de funcoes sem verificacao JWT (pois e chamada antes do usuario estar autenticado)

### Fluxo novo

```text
Usuario preenche formulario
        |
        v
Frontend chama Edge Function "clerk-signup"
  (email, password, name)
        |
        v
Edge Function cria usuario no Clerk via Backend API
  (sem verificacao de email)
        |
        v
Edge Function gera senha deterministica
  e faz signInWithPassword no Supabase
        |
        v
Retorna access_token + refresh_token
        |
        v
Frontend faz supabase.auth.setSession()
  -> Usuario logado instantaneamente
```

### Detalhes tecnicos da Edge Function

- Endpoint Clerk: `POST https://api.clerk.com/v1/users`
- Body: `{ email_address: [email], password, first_name, skip_password_checks: false }`
- Header: `Authorization: Bearer CLERK_SECRET_KEY`
- Apos criacao, reutiliza a logica de `generateDeterministicPassword` e `signInWithPassword` do Supabase (mesma logica do `clerk-auth-bridge`)

