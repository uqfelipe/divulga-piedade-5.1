
# Login via WhatsApp com codigo de verificacao

## Resumo
Criar um novo metodo de login onde o usuario informa seu numero de WhatsApp, recebe um codigo de 6 digitos via mensagem no WhatsApp (usando a API Whatsapi.my), e apos verificar o codigo, define uma senha para acessos futuros. Nos proximos logins, ele entra com numero + senha.

## Fluxo do usuario

### Primeiro acesso (Cadastro via WhatsApp)
1. Usuario informa o numero de WhatsApp
2. Sistema envia codigo de 6 digitos via WhatsApp (API Whatsapi.my)
3. Usuario digita o codigo recebido
4. Sistema verifica o codigo
5. Usuario define nome, senha e foto de perfil
6. Conta criada - usuario logado

### Login recorrente
1. Usuario informa numero de WhatsApp + senha
2. Sistema autentica e faz login

### Esqueceu a senha
1. Usuario informa numero de WhatsApp
2. Recebe codigo de verificacao no WhatsApp
3. Apos verificar, define nova senha

## Alteracoes tecnicas

### 1. Secrets necessarios
Adicionar duas secrets no Supabase:
- `WHATSAPI_URL`: URL base da API (ex: `https://ipazua.uazapi.com`)
- `WHATSAPI_TOKEN`: Token da instancia do WhatsApp

### 2. Tabela de codigos de verificacao (migration SQL)
Criar tabela `whatsapp_verification_codes` para armazenar codigos temporarios:
- `id` (uuid, PK)
- `phone` (text, numero formatado 55XXXXXXXXXXX)
- `code` (text, 6 digitos)
- `expires_at` (timestamptz, 5 minutos apos criacao)
- `verified` (boolean, default false)
- `created_at` (timestamptz)

Com RLS: apenas service_role pode acessar (edge function usa service role key).

### 3. Edge Function: `whatsapp-send-code`
- Recebe `{ phone: "5511999999999" }`
- Gera codigo aleatorio de 6 digitos
- Salva na tabela `whatsapp_verification_codes`
- Envia mensagem via API Whatsapi.my (`POST /send/text`) com o codigo
- Retorna sucesso/erro
- Rate limit: maximo 3 codigos por numero em 15 minutos

### 4. Edge Function: `whatsapp-verify-code`
- Recebe `{ phone, code }`
- Verifica se o codigo esta correto e nao expirou
- Marca como verificado
- Retorna `{ verified: true }` ou erro

### 5. Edge Function: `whatsapp-auth`
- Recebe `{ phone, password, action }` onde action = "login" | "register"
- **Register**: Verifica se o codigo foi verificado, cria usuario no Supabase Auth usando email sintetico (`55XXXXXXXXXXX@whatsapp.local`) com a senha fornecida, cria perfil com whatsapp
- **Login**: Faz `signInWithPassword` com email sintetico + senha
- Retorna session token

### 6. Componente: `WhatsAppLoginForm.tsx`
Novo componente com 3 etapas:
- **Etapa 1**: Campo de WhatsApp + botao "Enviar codigo" (para novos) OU campos WhatsApp + Senha + botao "Entrar" (para usuarios existentes)
- **Etapa 2** (novo usuario): Campo para digitar codigo de 6 digitos
- **Etapa 3** (novo usuario): Campos de nome, senha, confirmar senha, foto

### 7. Componente: `WhatsAppSignupForm.tsx`
Formulario de cadastro via WhatsApp:
- Informa numero -> recebe codigo -> verifica -> define nome + senha + foto

### 8. Atualizar `Login.tsx`
Adicionar as novas abas/opcoes de login via WhatsApp, mantendo o login por email existente. Reorganizar tabs para incluir:
- Tab "WhatsApp" (novo, principal)
- Tab "Email" (existente)

### 9. Atualizar `supabase/config.toml`
Adicionar as novas edge functions com `verify_jwt = false`.

## Detalhes da integracao com Whatsapi.my

A API sera chamada pela edge function (server-side) com:
```
POST https://ipazua.uazapi.com/send/text
Headers: { "token": "<WHATSAPI_TOKEN>" }
Body: {
  "number": "5511999999999",
  "text": "Seu codigo de verificacao Divulga Piedade: 123456\n\nNao compartilhe este codigo."
}
```

## Seguranca
- Codigos expiram em 5 minutos
- Maximo 3 tentativas de envio por numero em 15 minutos
- Maximo 5 tentativas de verificacao por codigo
- Senhas com minimo 6 caracteres
- Email sintetico (`numero@whatsapp.local`) impede login por email normal com esse endereco
- Edge functions validam todos os inputs
