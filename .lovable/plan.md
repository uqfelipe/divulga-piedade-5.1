
## Remover Login WhatsApp, Manter Email/Senha + Google

### O que sera feito

Substituir o formulario WhatsApp pelo formulario de email/senha que ja existe (`EmailLoginForm`), adicionando o botao de login com Google e um link para criar conta.

### Mudancas

#### 1. `src/pages/Login.tsx`
- Trocar `WhatsAppLoginForm` por `EmailLoginForm`
- Atualizar textos do header desktop: "Bem-vindo de volta" / "Entre com seu email e senha"
- Remover import do `WhatsAppLoginForm`
- Adicionar botao Google e link de cadastro abaixo do `EmailLoginForm`

#### 2. `src/pages/Login.tsx` - Conteudo do Card
O card tera:
1. `EmailLoginForm` (email + senha + lembrar dados + esqueceu senha + botao Entrar)
2. Divisor "ou"
3. Botao "Entrar com Google" (usando `supabase.auth.signInWithOAuth`)
4. Link "Nao tem conta? Cadastre-se" apontando para `/cadastro`

#### 3. Nenhum arquivo sera deletado
Os componentes WhatsApp continuam existindo no codigo mas nao serao mais usados na pagina de login. Podem ser removidos depois se quiser.

### Detalhes tecnicos

- O login com Google usa `supabase.auth.signInWithOAuth({ provider: 'google' })` direto no componente Login
- O `EmailLoginForm` ja tem toda a logica de email/senha implementada
- O `redirectTo` do Google sera `window.location.origin`
