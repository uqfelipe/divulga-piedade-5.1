

## Problema Real

O codigo atual faz:
```
const idToken = await result.user.getIdToken();
```

Isso retorna o **Firebase ID Token**, que tem:
- `iss`: `https://securetoken.google.com/divulgapiedadeoficial`
- `aud`: `divulgapiedadeoficial`

Mas o Supabase `signInWithIdToken({ provider: 'google' })` espera um **Google OAuth ID Token**, que tem:
- `iss`: `accounts.google.com`
- `aud`: `440016984215-s3a5v9ou8nb6idu0ihg38174ss2a4fcb.apps.googleusercontent.com`

Esse token Google OAuth **ja esta disponivel** no resultado do `signInWithPopup`, basta extrair com `GoogleAuthProvider.credentialFromResult()`.

## Solucao

### Passo 1: Alterar AuthContext.tsx para usar o token correto

Na funcao `signInWithGoogle`, trocar `result.user.getIdToken()` por `GoogleAuthProvider.credentialFromResult(result)?.idToken`:

```typescript
import { GoogleAuthProvider } from "firebase/auth";

// ANTES (errado - token do Firebase):
const idToken = await result.user.getIdToken();

// DEPOIS (correto - token do Google OAuth):
const credential = GoogleAuthProvider.credentialFromResult(result);
const idToken = credential?.idToken;

if (!idToken) {
  throw new Error('Nao foi possivel obter o token do Google');
}
```

### Passo 2: Configurar o Client ID correto no Supabase

No **Supabase Dashboard > Authentication > Providers > Google**, o Client ID deve ser:

```
440016984215-s3a5v9ou8nb6idu0ihg38174ss2a4fcb.apps.googleusercontent.com
```

E o Client Secret deve ser o correspondente a esse Client ID, encontrado em:
**Firebase Console > Authentication > Sign-in method > Google > Web SDK configuration > Web client secret**

### Passo 3: Adicionar import do GoogleAuthProvider

Verificar que o import de `GoogleAuthProvider` esta disponivel no AuthContext.tsx (pode vir do firebase.ts ou importar diretamente de `firebase/auth`).

## Resumo Tecnico

- `result.user.getIdToken()` = token emitido pelo Firebase (issuer: securetoken.google.com) -- Supabase nao aceita
- `GoogleAuthProvider.credentialFromResult(result).idToken` = token emitido pelo Google (issuer: accounts.google.com) -- Supabase aceita
- O Client ID no Supabase deve bater com o `aud` do token Google OAuth

## Arquivos alterados

1. `src/contexts/AuthContext.tsx` - trocar a forma de obter o idToken na funcao signInWithGoogle

