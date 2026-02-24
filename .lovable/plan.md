
# Remover modal/checkout padrão do Clerk - Login direto com Google

## Problema
Ao clicar em "Entrar com Google", o Clerk exibe sua interface padrão de cadastro ("Create your account") em vez de redirecionar diretamente para a tela de login do Google. Isso acontece porque o Clerk tem uma UI intermediaria habilitada por padrão.

## Solucao

### 1. Configuracao no Clerk Dashboard (acao manual do usuario)
Antes de tudo, e necessario configurar o Clerk Dashboard:
- Ir em **Configure > Social Connections** e habilitar **Google**
- Ir em **Configure > Restrictions** e garantir que o fluxo de sign-up nao exige campos extras

### 2. Alteracoes no codigo

**Arquivo: `src/App.tsx`**
- Adicionar a prop `appearance` ao `ClerkProvider` para esconder completamente qualquer UI padrao do Clerk
- Adicionar `signInForceRedirectUrl` e `signUpForceRedirectUrl` para evitar que o Clerk mostre telas intermediarias

**Arquivo: `src/contexts/AuthContext.tsx`**
- Na funcao `signInWithGoogle`, usar tambem `signUp.authenticateWithRedirect` como fallback, pois quando o usuario e novo, o `signIn` pode nao funcionar e o Clerk acaba mostrando a tela de cadastro
- Adicionar tratamento para detectar se o usuario ja existe ou nao e redirecionar adequadamente

**Arquivo: `src/pages/SSOCallback.tsx`**
- Adicionar props `signInFallbackRedirectUrl` e `signUpFallbackRedirectUrl` para garantir que apos o callback, o usuario va direto para a pagina correta sem UI intermediaria

### Detalhes tecnicos

A mudanca principal e no `signInWithGoogle`:

```text
Fluxo atual:
  Botao Google -> signIn.authenticateWithRedirect -> Clerk mostra modal -> Google

Fluxo corrigido:
  Botao Google -> signIn.authenticateWithRedirect -> Google (direto)
  Se erro (user nao existe) -> signUp.authenticateWithRedirect -> Google (direto)
```

No `ClerkProvider`, serao adicionadas as props:
- `afterSignInUrl="/"` 
- `afterSignUpUrl="/"`
- `appearance` com estilos para esconder elementos visuais do Clerk caso algum ainda apareca

A funcao `signInWithGoogle` sera atualizada para tentar `signIn` primeiro e, em caso de falha, usar `signUp` automaticamente, ambos com `authenticateWithRedirect` para ir direto ao Google sem UI intermediaria.
