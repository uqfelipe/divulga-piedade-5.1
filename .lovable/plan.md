
# Autenticacao Hibrida: Email/Senha (Supabase) + Social (Auth0)

## Resumo da Arquitetura

```text
+------------------+       +------------------+       +------------------+
|   Frontend       |       |  Auth0           |       |  Supabase        |
|                  |       |  (Social Only)   |       |  (Fonte verdade) |
|  Login Page      |------>|  Google / Apple   |------>|  auth0-bridge    |
|  - Email/Senha   |       +------------------+       |  (Edge Function) |
|  - Google        |                                   |                  |
|  - Apple         |----(direto)--------------------->|  Supabase Auth   |
|                  |                                   |  (email/senha)   |
+------------------+                                   +------------------+
```

- **Email/Senha**: usa Supabase Auth nativamente (signUp, signInWithPassword), sem Auth0
- **Google/Apple**: continua usando Auth0 + auth0-bridge para criar sessao Supabase
- **Linkagem**: a auth0-bridge detecta se ja existe usuario com mesmo email e vincula em vez de duplicar
- **Logout**: detecta se o login foi via Auth0 ou email/senha para saber se precisa chamar auth0Logout

---

## 1. Migracacao da Tabela `profiles` - Novos Campos

Criar migracao SQL para adicionar campos de rastreamento de provedores:

```sql
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS sign_up_method text DEFAULT 'email',
  ADD COLUMN IF NOT EXISTS linked_providers jsonb DEFAULT '[]'::jsonb;
```

- `sign_up_method`: `'email'`, `'google'`, `'apple'`
- `linked_providers`: array JSON com objetos `{"provider": "google", "provider_user_id": "...", "linked_at": "..."}`

---

## 2. Atualizar AuthContext

Arquivo: `src/contexts/AuthContext.tsx`

Adicionar ao `AuthContextType`:
- `signUpWithEmail(email, password, name)` - registro com Supabase Auth
- `signInWithEmail(email, password)` - login com Supabase Auth
- `resetPassword(email)` - enviar email de reset de senha
- `loginMethod: 'email' | 'auth0' | null` - rastrear como o usuario logou

Implementacao:

**signUpWithEmail**: chamar `supabase.auth.signUp({ email, password, options: { emailRedirectTo, data: { name, full_name, sign_up_method: 'email' } } })`. Se retornar sucesso mas com `identities` vazio ou `email_confirmed_at` nulo, informar que verificacao de email foi enviada.

**signInWithEmail**: chamar `supabase.auth.signInWithPassword({ email, password })`. Se email nao verificado, retornar erro claro.

**handleSignOut atualizado**: verificar `loginMethod` - se `'email'`, fazer apenas `supabase.auth.signOut()` e redirecionar (sem chamar auth0Logout). Se `'auth0'`, manter fluxo atual.

**Rastreamento do loginMethod**: quando o bridge Auth0 completa com sucesso, setar `loginMethod = 'auth0'`. Quando signInWithEmail completa, setar `loginMethod = 'email'`. Persistir em sessionStorage.

---

## 3. Atualizar Tela de Login

Arquivo: `src/pages/Login.tsx`

Reestruturar para incluir:
- Formulario de email/senha com tabs "Entrar" / "Criar conta"
- Campos: email, senha (e nome no modo registro)
- Botao de acao principal
- Separador "ou continue com"
- Botoes sociais (Google, Apple) - mantidos como estao
- Link "Esqueceu a senha?"
- Mensagem pos-registro: "Verifique seu e-mail para confirmar sua conta"

Arquivo: `src/components/auth/SocialLoginButtons.tsx` - manter como esta, apenas importado na nova tela.

Novo componente: `src/components/auth/EmailLoginForm.tsx`
- Formulario com react-hook-form + zod
- Validacao: email valido, senha minimo 6 caracteres, nome obrigatorio no registro
- Exibir toast/mensagem de verificacao de email apos registro
- Link para "Esqueceu a senha?"

---

## 4. Pagina de Reset de Senha

Novo arquivo: `src/pages/ResetPassword.tsx`

- Rota: `/reset-password`
- Detectar `type=recovery` na URL hash
- Formulario para nova senha com confirmacao
- Chamar `supabase.auth.updateUser({ password })`
- Redirecionar para `/login` apos sucesso

Nova rota em `src/routes/index.tsx`:
```
<Route path="/reset-password" element={<ResetPassword />} />
```

---

## 5. Atualizar auth0-bridge para Linkagem de Contas

Arquivo: `supabase/functions/auth0-bridge/index.ts`

Logica atualizada:

1. Validar token Auth0 (sem mudanca)
2. Extrair `email`, `email_verified`, `sub`, `name`, `picture`
3. **Buscar usuario existente** no Supabase por email (via `adminClient.auth.admin.listUsers()` ou consulta direta na tabela `profiles`)
4. **Se usuario existe com mesmo email**:
   - Gerar sessao para esse usuario existente (magic link + OTP)
   - Atualizar `linked_providers` no perfil adicionando o provedor Auth0
   - Atualizar avatar se o usuario nao tiver um
5. **Se usuario nao existe**:
   - Criar usuario novo (fluxo atual)
   - Setar `sign_up_method` e `linked_providers` no perfil
6. **Se email nao verificado pelo provedor** (`email_verified === false`):
   - Retornar flag `email_verification_required: true` na resposta
   - Frontend deve pedir ao usuario para confirmar/verificar email

Mudancas especificas no codigo:
- Antes de `createUser`, fazer `adminClient.from('profiles').select('id').eq('email', finalEmail).maybeSingle()`
- Se encontrar, pular criacao e ir direto para geracao de sessao via magic link
- Apos sessao criada, fazer upsert em `linked_providers`:
  ```sql
  UPDATE profiles SET linked_providers = linked_providers || '[{"provider":"google","provider_user_id":"...","linked_at":"..."}]'
  WHERE id = userId AND NOT (linked_providers @> '[{"provider":"google"}]')
  ```

---

## 6. Atualizar Trigger `handle_new_user`

Migracao SQL para atualizar a funcao `handle_new_user` para popular `sign_up_method` a partir dos metadados:

```sql
-- Na insercao, setar sign_up_method a partir do user_metadata
sign_up_method = COALESCE(
  NULLIF(TRIM(new.raw_user_meta_data->>'sign_up_method'), ''),
  'email'
)
```

---

## 7. Secao "Contas Conectadas" no Perfil

Novo componente: `src/components/profile/LinkedProviders.tsx`

- Exibir lista de provedores vinculados (lidos de `profiles.linked_providers`)
- Para cada provedor: icone + nome + data de vinculacao
- Botao "Vincular Google" / "Vincular Apple" se nao estiver vinculado (dispara fluxo Auth0)
- Se o metodo principal for email/senha, exibir "Email e Senha" como metodo primario

Integrar na pagina de perfil existente (`src/pages/Profile.tsx`) como uma nova secao ou tab.

---

## 8. Configuracao do Supabase

**URL de redirecionamento**: garantir que o Site URL e Redirect URLs estejam configurados no Supabase Dashboard (Authentication > URL Configuration) para que a verificacao de email e o reset de senha funcionem corretamente.

**Templates de email**: o Supabase ja envia emails de confirmacao e reset automaticamente. Os templates podem ser personalizados no Dashboard (Authentication > Email Templates).

---

## Sequencia de Implementacao

1. Criar migracao SQL (novos campos em profiles + update do trigger)
2. Atualizar `auth0-bridge` com logica de linkagem
3. Atualizar `AuthContext` com novos metodos
4. Criar `EmailLoginForm` component
5. Atualizar `Login.tsx` com formulario hibrido
6. Criar `ResetPassword.tsx` e registrar rota
7. Criar `LinkedProviders.tsx` e integrar no perfil
8. Testar fluxos ponta a ponta

---

## Riscos e Mitigacoes

- **Risco**: usuario com email no Auth0 diferente do Supabase cria conta duplicada
  - Mitigacao: busca por email na bridge antes de criar, com fallback para criacao se nao encontrado

- **Risco**: logout de email/senha dispara auth0Logout desnecessario (redireciona para Auth0)
  - Mitigacao: rastrear `loginMethod` em sessionStorage para decidir fluxo de logout

- **Risco**: email de verificacao nao chega ou expira
  - Mitigacao: botao "Reenviar email de verificacao" na tela de login; mensagem clara de orientacao

- **Risco**: conflito se usuario registra por email e depois tenta social com mesmo email
  - Mitigacao: a bridge detecta usuario existente e vincula em vez de duplicar; atualiza `linked_providers`
