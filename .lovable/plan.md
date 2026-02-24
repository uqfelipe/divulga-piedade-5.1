

# Esconder a UI padrao do Clerk e manter apenas os botoes personalizados

## Problema
Quando o usuario clica em login social (Google, Apple, Facebook), o Clerk mostra sua propria tela "Create your account" em vez de redirecionar direto para o provedor OAuth. Isso acontece porque `authenticateWithRedirect` pode acionar a UI do Clerk quando detecta que o usuario nao tem conta.

## Solucao

### 1. Forcar redirecionamento direto para o provedor OAuth
**Arquivo: `src/contexts/AuthContext.tsx`**

Alterar a funcao `signInWithOAuth` para usar `authenticateWithRedirect` tanto no signIn quanto no signUp simultaneamente, e adicionar o parametro `unsafeMetadata` com `{ skipForm: true }` para evitar que o Clerk mostre formularios intermediarios. Tambem usar `signUp.authenticateWithRedirect` como primeira tentativa quando o provedor nao encontra o usuario, garantindo que a conta seja criada automaticamente sem exibir a tela do Clerk.

### 2. Ocultar completamente a UI do Clerk via CSS
**Arquivo: `src/index.css`**

Adicionar regras CSS globais para esconder qualquer elemento do Clerk que possa aparecer:
- `.cl-rootBox`, `.cl-card`, `.cl-modalBackdrop`, `.cl-internal-*` com `display: none !important`
- Isso garante que mesmo se o Clerk tentar renderizar algo, nao sera visivel

### 3. Melhorar a configuracao do ClerkProvider
**Arquivo: `src/App.tsx`**

Atualizar o `appearance` do ClerkProvider para esconder mais elementos e adicionar `signUpForceRedirectUrl` e `signInForceRedirectUrl` para forcar redirecionamento.

### 4. Remover botao Google duplicado da pagina de Signup
**Arquivo: `src/pages/Signup.tsx`**

A pagina de Signup tem um botao Google hardcoded (linhas 13-51, 171-183) ALEM do componente `SocialLoginButtons` dentro do `SignupForm`. Remover o botao Google duplicado e o separador, ja que o `SignupForm` ja inclui o `SocialLoginButtons` com os 3 provedores (Google, Apple, Facebook).

### 5. Manter apenas Google, Apple e Facebook
**Arquivo: `src/components/auth/SocialLoginButtons.tsx`**

Ja esta correto com apenas os 3 provedores. Nenhuma alteracao necessaria.

## Resumo das alteracoes

| Arquivo | Alteracao |
|---|---|
| `src/index.css` | CSS global para esconder UI do Clerk |
| `src/App.tsx` | Melhorar appearance config do ClerkProvider |
| `src/contexts/AuthContext.tsx` | Ajustar signInWithOAuth para evitar tela intermediaria |
| `src/pages/Signup.tsx` | Remover botao Google duplicado |

