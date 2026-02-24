

# Usar Paginas Padrao do Clerk para Login e Cadastro

## Resumo
Substituir as paginas customizadas de login (`/login`) e cadastro (`/cadastro`) pelos componentes nativos do Clerk (`<SignIn />` e `<SignUp />`), que ja incluem formularios de email/senha, login social, e gerenciamento de sessao integrado.

## Alteracoes

### 1. `src/main.tsx` - Remover supressao da UI do Clerk
Remover todo o bloco `appearance` que esconde os componentes visuais do Clerk (as regras `display: 'none'`). Isso permitira que `<SignIn />` e `<SignUp />` renderizem normalmente.

### 2. `src/pages/Login.tsx` - Usar `<SignIn />` do Clerk
Substituir todo o conteudo customizado (EmailLoginForm, SocialLoginButtons, etc.) pelo componente `<SignIn />` importado de `@clerk/react-router`. Manter o layout visual (background, logo, animacoes) mas trocar o card interno pelo componente do Clerk.

### 3. `src/pages/Signup.tsx` - Usar `<SignUp />` do Clerk
Mesmo tratamento: substituir o `SignupForm` customizado pelo componente `<SignUp />` do Clerk.

### 4. `src/main.tsx` - Atualizar rotas do Clerk
Configurar `signInUrl="/login"` e `signUpUrl="/cadastro"` no `ClerkProvider` (ja estao configurados).

### 5. `src/routes/index.tsx` - Manter rotas existentes
As rotas `/login`, `/cadastro` e `/sso-callback` permanecem iguais.

### 6. `src/contexts/AuthContext.tsx` - Simplificar
Os metodos `signInWithEmailPassword`, `signInWithGoogle`, `signInWithApple`, `signInWithFacebook` e `signUpWithEmail` podem ser mantidos para compatibilidade, mas nao serao mais chamados pelas paginas de login/cadastro (o Clerk gerencia isso internamente).

## Secao Tecnica

**Componentes Clerk utilizados:**
- `import { SignIn } from "@clerk/react-router"` - Formulario completo de login
- `import { SignUp } from "@clerk/react-router"` - Formulario completo de cadastro

**Props importantes:**
- `routing="path"` e `path="/login"` para que o Clerk gerencie sub-rotas internas
- `signUpUrl="/cadastro"` para linkar ao cadastro
- `appearance` pode ser customizado localmente para ajustar cores ao tema do app

**O que muda no fluxo:**
- Login por email/senha, Google, Apple, Facebook serao gerenciados diretamente pelo Clerk
- O `AuthContext` continuara funcionando normalmente pois escuta `isSignedIn` do Clerk
- O provisionamento do usuario no Supabase (via `get_my_uid()`) continua automatico apos login

**O que NAO muda:**
- Integracao Supabase Third-Party Auth
- RLS policies
- Resolucao de usuario no AuthContext
- Rotas protegidas

