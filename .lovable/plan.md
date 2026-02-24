

## Corrigir erro "You're already signed in" no login com Google

### Problema
Quando o usuario tenta fazer login com Google, o Clerk retorna o erro "You're already signed in" porque ja existe uma sessao ativa no Clerk. A pagina de login nao esta verificando se o usuario ja esta autenticado para redireciona-lo automaticamente.

### Solucao

Duas correcoes complementares:

### 1. Redirecionar usuario autenticado para fora da pagina de login

**Arquivo: `src/pages/Login.tsx`**
- Importar `useAuth` do AuthContext
- Se `user` ja existir (sessao ativa), redirecionar para `/` automaticamente com `Navigate`

### 2. Tratar o erro "already signed in" no fluxo OAuth

**Arquivo: `src/contexts/AuthContext.tsx`**
- Na funcao `signInWithOAuth`, verificar se `isSignedIn` ja e `true`
- Se sim, nao tentar autenticar novamente - apenas redirecionar para home

### Resumo tecnico

| Arquivo | Mudanca |
|---|---|
| `src/pages/Login.tsx` | Adicionar redirect se usuario ja autenticado |
| `src/contexts/AuthContext.tsx` | No `signInWithOAuth`, verificar `isSignedIn` antes de iniciar o fluxo OAuth |

Isso resolve tanto o caso de acessar a pagina de login ja logado quanto o caso de clicar nos botoes sociais com sessao ativa.
