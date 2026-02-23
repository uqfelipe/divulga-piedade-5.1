

## Problema

O erro "Bad ID token" acontece porque o **Client ID configurado no Supabase** nao e o mesmo que o Firebase usa para gerar os tokens. O Firebase do projeto `divulgapiedadeoficial` (sender ID `440016984215`) gera tokens com um `aud` (audience) diferente do `103368533177-...` que voce colocou no Supabase.

## Solucao

### Passo 1: Adicionar log temporario para descobrir o Client ID correto

Vou adicionar um `console.log` no codigo que decodifica o ID Token do Firebase e mostra o campo `aud` (audience). Isso vai revelar exatamente qual Client ID voce precisa colocar no Supabase.

**Arquivo:** `src/contexts/AuthContext.tsx`

Na funcao `signInWithGoogle`, logo apos obter o `idToken`, adicionar:

```typescript
const result = await signInWithPopup(firebaseAuth, googleProvider);
const idToken = await result.user.getIdToken();

// DEBUG: mostrar o audience do token para configurar no Supabase
const payload = JSON.parse(atob(idToken.split('.')[1]));
console.log('=== FIREBASE TOKEN AUD (use este Client ID no Supabase) ===', payload.aud);
```

### Passo 2: Copiar o Client ID correto para o Supabase

1. Faca login com Google novamente
2. Abra o console do navegador (F12 > Console)
3. Procure a mensagem `=== FIREBASE TOKEN AUD ===`
4. O valor mostrado e o **Client ID correto** que deve ir no Supabase
5. Va em **Supabase Dashboard > Authentication > Providers > Google**
6. Substitua o Client ID pelo valor do console
7. Para o Client Secret, va em **Firebase Console > Authentication > Sign-in method > Google > Web SDK configuration** e copie o Web client secret de la

### Passo 3: Remover o log de debug

Apos o login funcionar, remover a linha de `console.log` adicionada.

## Resumo Tecnico

- O token JWT do Firebase contem um campo `aud` (audience) que e o Client ID do projeto
- O Supabase valida se o `aud` do token bate com o Client ID configurado
- Se nao batem: "Bad ID token"
- Com o log, voce vai ver exatamente qual valor usar

