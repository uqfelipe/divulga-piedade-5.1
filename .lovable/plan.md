

# Plano: Autenticacao 100% Firebase (sem Supabase Auth)

## Resumo do Problema

Atualmente, o login com Google funciona assim:
1. Firebase abre o popup do Google e gera um `idToken`
2. Esse token e enviado ao Supabase via `signInWithIdToken()`
3. Supabase cria uma sessao e todas as consultas ao banco usam `auth.uid()` para seguranca (RLS)

Voce quer remover o passo 2 (Supabase Auth) e usar **apenas Firebase**. O desafio e que toda a seguranca do banco de dados (mais de 50 politicas RLS) depende de `auth.uid()` do Supabase.

## Estrategia Proposta

Criar uma **Edge Function "ponte"** que recebe o token do Firebase, valida com o Firebase Admin SDK, e gera um **JWT customizado do Supabase**. Assim:

- O usuario so interage com o Firebase (popup Google, email/senha Firebase)
- O Supabase **nao precisa ter o Google Provider configurado**
- As politicas RLS continuam funcionando porque o JWT customizado contem o `sub` (user_id) correto
- Nao precisa reescrever NENHUMA politica RLS

## Etapas de Implementacao

### 1. Criar Edge Function `firebase-auth-bridge`
- Recebe o Firebase ID Token do frontend
- Valida o token com a API do Google (verificacao publica, sem Firebase Admin SDK pesado)
- Busca ou cria o usuario no Supabase Auth usando o service_role key
- Gera um JWT customizado do Supabase com o `sub` correto
- Retorna o JWT para o frontend

### 2. Atualizar o `AuthContext.tsx`
- `signInWithGoogle()`: Apos o popup do Firebase, envia o token para a Edge Function em vez de `signInWithIdToken()`
- `signInWithEmailPassword()`: Migrar para Firebase Auth `signInWithEmailAndPassword()` e depois usar a mesma ponte
- `signOut()`: Chamar `firebaseAuth.signOut()` alem do `supabase.auth.signOut()`
- `resetPassword()` e `updatePassword()`: Migrar para Firebase Auth (`sendPasswordResetEmail`, `updatePassword`)
- Manter o listener `onAuthStateChange` do Supabase para reagir a sessao

### 3. Atualizar o Signup (`useSignupForm.ts`)
- Criar usuario com `createUserWithEmailAndPassword()` do Firebase
- Apos criacao, chamar a Edge Function ponte para sincronizar com Supabase
- Manter a logica de criacao de perfil no Supabase

### 4. Atualizar Logout (`cleanLogout.ts`)
- Adicionar `firebaseAuth.signOut()` antes do `supabase.auth.signOut()`

### 5. Configurar Secret necessario
- Adicionar `SUPABASE_JWT_SECRET` nas secrets da Edge Function (para assinar os JWTs customizados)

## Secao Tecnica

### Fluxo de autenticacao novo

```text
Usuario clica "Entrar com Google"
       |
       v
Firebase abre popup Google
       |
       v
Firebase retorna idToken
       |
       v
Frontend envia idToken para Edge Function /firebase-auth-bridge
       |
       v
Edge Function valida token com Google APIs
       |
       v
Edge Function cria/busca usuario no Supabase (service_role)
       |
       v
Edge Function gera JWT Supabase customizado
       |
       v
Frontend usa supabase.auth.setSession() com o JWT
       |
       v
RLS funciona normalmente com auth.uid()
```

### Arquivos que serao modificados
- `src/contexts/AuthContext.tsx` - Refatorar todos os metodos de auth
- `src/hooks/auth/useSignupForm.ts` - Migrar signup para Firebase
- `src/utils/cleanLogout.ts` - Adicionar Firebase signOut
- `src/lib/firebase.ts` - Adicionar imports de email/password auth
- `supabase/functions/firebase-auth-bridge/index.ts` - Nova Edge Function
- `supabase/config.toml` - Adicionar config da nova funcao

### Arquivos que NAO serao alterados
- Nenhuma politica RLS precisa mudar
- Nenhum componente de UI precisa mudar (exceto AuthContext)
- Nenhum hook que usa `user.id` precisa mudar
- Edge Functions existentes continuam funcionando

### Vantagem
- Voce configura tudo apenas no Firebase Console (sem mexer no Supabase Auth providers)
- A seguranca do banco continua intacta
- Mudanca minima no codigo existente

