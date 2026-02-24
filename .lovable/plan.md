

# Corrigir auth0-bridge: updateUser não é função

## Problema

O login no Auth0 funciona (usuarios aparecem no painel Auth0), mas a bridge falha ao tentar criar a sessão Supabase. O erro nos logs é:

```
adminClient.auth.admin.updateUser is not a function
```

Isso acontece porque a versão do `@supabase/supabase-js` importada via `esm.sh` (sem versão exata) não expõe o método `updateUser`. Além disso, o `listUsers({ perPage: 1000 })` é ineficiente.

## Solução

Reescrever a edge function `auth0-bridge` com as seguintes correções:

### 1. Fixar versão do Supabase JS

Trocar:
```
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
```
Por:
```
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
```

### 2. Buscar usuario pelo email na tabela `profiles` (em vez de listUsers)

Em vez de listar todos os usuários do Auth, consultar a tabela `profiles` pelo email usando o service role client. Isso é mais rápido e escala.

### 3. Remover chamada a `updateUser` para usuarios existentes

Se o usuário já existe, não precisa atualizar metadata -- basta gerar a sessão diretamente. O trigger `handle_new_user` já cuida de manter o perfil atualizado.

### 4. Tratar erro de usuario duplicado no `createUser`

Se o `createUser` falhar porque o email já existe (race condition ou usuário criado por outro método), buscar o usuário existente e prosseguir.

## Arquivo editado

- `supabase/functions/auth0-bridge/index.ts`

## Fluxo corrigido

```text
Auth0 JWT recebido
       |
  Validar via JWKS
       |
  Extrair email do payload
       |
  Buscar na tabela profiles pelo email
       |
  +-- Encontrou? --> Usar o ID existente
  |
  +-- Nao encontrou? --> createUser no Supabase Auth
       |
  generateLink (magiclink) com o email
       |
  verifyOtp para obter session tokens
       |
  Retornar access_token + refresh_token
```

## Resultado esperado

Apos a correção, os usuários que fazem login pelo Auth0 (Google) terão a sessão Supabase criada corretamente, e o app mostrará o avatar/nome no header em vez de "Fazer Login".

