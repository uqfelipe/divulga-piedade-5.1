

## Simplificar Login: Apenas numero de WhatsApp + codigo

O objetivo e deixar o fluxo de login o mais simples possivel: o usuario digita o numero, recebe um codigo no WhatsApp, e entra no app. Sem senha.

### Fluxo simplificado

1. **Tela inicial**: Apenas input de numero de WhatsApp + botao "Enviar codigo"
2. **Tela de codigo**: Digitar o codigo de 6 digitos recebido
3. **Se usuario existe**: Login automatico via codigo (sem senha)
4. **Se usuario nao existe**: Tela de registro pedindo apenas o nome (sem senha)

### Mudancas necessarias

#### 1. Frontend - `src/components/auth/WhatsAppLoginForm.tsx`
- Remover os steps `login`, `forgot`, `forgot-code`, `reset-password`
- Manter apenas: `phone`, `code`, `register`
- Step `phone`: Apenas input de numero + botao "Enviar codigo" (remover botao "Entrar com WhatsApp + Senha" e divisor "Ja tem conta?")
- Texto do botao principal: "Enviar codigo" (em vez de "Criar conta via WhatsApp")
- Step `code`: Manter como esta (ja faz login automatico via `login-with-code`)
- Step `register`: Pedir apenas o nome (remover campos de senha e confirmacao de senha)
- Remover estados e funcoes nao utilizados: `password`, `confirmPassword`, `showPassword`, `handleLogin`, `handleResetPassword`
- Remover imports nao utilizados: `Eye`, `EyeOff`, `KeyRound`, `LogIn`

#### 2. Edge Function - `supabase/functions/whatsapp-auth/index.ts`
- Action `register`: Tornar senha opcional. Se nao receber senha, gerar uma senha aleatoria (UUID) internamente para criar o usuario no Supabase Auth
- Manter as actions `login-with-code` e `login` como estao (para compatibilidade)

#### 3. Login Page - `src/pages/Login.tsx`
- Atualizar textos do header desktop para refletir o novo fluxo simplificado (ex: "Entre com WhatsApp")
- Remover referencias a `activeTab` ja que nao ha mais tabs

### Detalhes tecnicos

- O registro sem senha funciona gerando um `crypto.randomUUID()` como senha no backend quando o campo `password` nao e enviado
- O login posterior sempre sera via codigo OTP (`login-with-code`), nunca via senha
- Isso elimina a necessidade do usuario lembrar qualquer senha
