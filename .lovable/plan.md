

## Corrigir login com Clerk: ClerkProvider + Dashboard

### Problema principal
O login com email+senha retorna erro **422** do Clerk: `"password does not match one of the allowed values for parameter strategy"`. Isso acontece porque a estrategia **Password** nao esta habilitada no dashboard do Clerk.

### Parte 1: Configuracao no Clerk Dashboard (obrigatorio)
Voce precisa fazer isso manualmente no dashboard:

1. Acesse **dashboard.clerk.com** > sua instancia `composed-cicada-14`
2. Va em **Configure** > **Email, Phone, Username**
3. Clique em **Email address**
4. Habilite **Password** como metodo de autenticacao
5. Salve

Sem isso, o `signIn.create({ identifier, password })` sempre vai falhar com 422.

### Parte 2: Atualizar ClerkProvider (codigo)
O `ClerkProvider` em `src/App.tsx` usa props **deprecated** (`afterSignInUrl`, `afterSignUpUrl`). De acordo com a documentacao que voce enviou, essas props devem ser substituidas pelas versoes atuais.

**Arquivo:** `src/App.tsx`

Alteracoes no `ClerkProvider`:
- Remover `afterSignInUrl` (deprecated)
- Remover `afterSignUpUrl` (deprecated)
- Manter `signInForceRedirectUrl="/"` (ja existe)
- Manter `signUpForceRedirectUrl="/"` (ja existe)
- Adicionar `signInUrl="/login"` para que o Clerk saiba onde fica a pagina de login
- Adicionar `signUpUrl="/cadastro"` para que o Clerk saiba onde fica a pagina de cadastro

### Resultado esperado
Apos habilitar a estrategia Password no dashboard e atualizar as props do ClerkProvider, o login com email+senha e com Google devem funcionar corretamente.

