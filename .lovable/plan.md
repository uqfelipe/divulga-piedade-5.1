

## Remover Login com Google

Remover completamente o login com Google do aplicativo, incluindo toda a integracao com Firebase Auth.

### Arquivos a serem alterados

**1. Deletar `src/lib/firebase.ts`**
- Arquivo inteiro removido (configuracao Firebase so era usada para Google Auth)

**2. `src/contexts/AuthContext.tsx`**
- Remover imports do Firebase (`signInWithPopup`, `GoogleAuthProvider`, `firebaseAuth`, `googleProvider`)
- Remover funcao `normalizeGoogleError`
- Remover metodo `signInWithGoogle` do provider
- Remover `signInWithGoogle` da interface `AuthContextType`
- Remover do objeto `value` passado ao Provider

**3. `src/components/auth/EmailLoginForm.tsx`**
- Remover componente `GoogleIcon`
- Remover estado `isGoogleLoading`
- Remover funcao `handleGoogleSignIn`
- Remover o botao "Entrar com Google" e o separador "ou" do JSX
- Remover `signInWithGoogle` do destructuring de `useAuth()`

**4. `src/pages/Signup.tsx`**
- Remover componente `GoogleIcon`
- Remover estado `isGoogleLoading`
- Remover funcao `handleGoogleSignIn`
- Remover `signInWithGoogle` do destructuring de `useAuth()`
- Remover o botao "Entrar com Google" e o separador "ou" do JSX

**5. `package.json`**
- Remover dependencia `firebase`

### O que NAO sera alterado
- Links do Google Maps em `InfoSection.tsx` e `Essencial.tsx` (nao tem relacao com autenticacao)
- Login por email/senha continua funcionando normalmente

