

## Adicionar Login com Google (Bridge Firebase + Supabase)

O Firebase vai gerenciar o popup de login do Google, e o token obtido sera repassado ao Supabase via `signInWithIdToken`. Assim, todo o sistema existente (perfis, RLS, lojas, favoritos, etc.) continua funcionando normalmente.

### Visao geral do fluxo

1. Usuario clica em "Entrar com Google"
2. Firebase abre o popup do Google (`signInWithPopup`)
3. Firebase retorna um `idToken` do Google
4. O app envia esse token para `supabase.auth.signInWithIdToken({ provider: 'google', token: idToken })`
5. Supabase cria/autentica o usuario e o trigger `handle_new_user` cria o perfil automaticamente
6. App funciona normalmente com o usuario Supabase

### Arquivos a criar/alterar

**1. Instalar dependencia `firebase`**

**2. Criar `src/lib/firebase.ts`**
- Configuracao do Firebase com `authDomain: "divulgacaratinga.shop"`
- Exportar `firebaseAuth` e `googleProvider` com `prompt: "select_account"`
- Placeholder para as credenciais Firebase (apiKey, projectId, appId, etc.)

**3. Alterar `src/contexts/AuthContext.tsx`**
- Adicionar imports do Firebase (`signInWithPopup`, `GoogleAuthProvider`)
- Adicionar funcao `normalizeGoogleError` para traduzir erros do popup em mensagens amigaveis
- Adicionar metodo `signInWithGoogle` na interface e no provider:
  - Chama `signInWithPopup(firebaseAuth, googleProvider)`
  - Extrai o `idToken` via `GoogleAuthProvider.credentialFromResult`
  - Passa o token para `supabase.auth.signInWithIdToken({ provider: 'google', token: idToken })`
  - Retorna `{ error, data }`
- Adicionar `signInWithGoogle` ao objeto `value` e a interface `AuthContextType`

**4. Alterar `src/components/auth/EmailLoginForm.tsx`**
- Adicionar componente `GoogleIcon` (SVG do logo do Google)
- Adicionar estado `isGoogleLoading`
- Adicionar funcao `handleGoogleSignIn` que chama `signInWithGoogle` do contexto
- Adicionar no JSX: botao "Entrar com Google" + separador "ou" acima do formulario de email

**5. Alterar `src/pages/Signup.tsx`**
- Mesmas alteracoes do EmailLoginForm: botao Google + separador "ou" acima do SignupForm

### Configuracoes externas necessarias (fora do Lovable)

**A. Firebase Console**
- Ativar provider Google em Authentication > Sign-in method
- Copiar as credenciais do `firebaseConfig` para substituir os placeholders no codigo

**B. Google Cloud Console**
- Em APIs e Servicos > Credenciais > OAuth 2.0 Client ID (Web):
  - Origens JavaScript autorizadas: `https://divulgacaratinga.shop` e a URL de preview do Lovable
  - URIs de redirecionamento: `https://divulgacaratinga.shop/__/auth/handler`

**C. Supabase Dashboard**
- Em Authentication > Providers > Google:
  - Ativar o provider Google
  - Colar o **Client ID** e **Client Secret** do mesmo OAuth Client do Google Cloud Console
  - Isso e obrigatorio para que `signInWithIdToken` funcione

### Secao tecnica

- O `authDomain` no Firebase sera configurado como `"divulgacaratinga.shop"` para branding profissional no popup
- A funcao `normalizeGoogleError` traduzira codigos como `auth/popup-closed-by-user`, `auth/network-request-failed`, `auth/unauthorized-domain` em mensagens em portugues
- O trigger existente `handle_new_user` no Supabase ja cuida de criar o perfil automaticamente quando um novo usuario e criado via Google
