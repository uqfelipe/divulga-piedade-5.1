

## Corrigir erro 400: redirect_uri_mismatch no Login com Google

### Causa raiz identificada
O arquivo `src/lib/firebase.ts` usa uma configuracao Firebase diferente da configuracao real do projeto. O `authDomain` no codigo (`divulgapiedadeoficial.web.app`) gera um `redirect_uri` diferente do que esta autorizado no Google Cloud Console, causando o erro 400.

### O que muda

Atualizar `src/lib/firebase.ts` com a configuracao correta compartilhada pelo usuario:

```text
Antes:
  authDomain: "divulgapiedadeoficial.web.app"
  appId: "1:440016984215:web:e7caa675fb976d0d3531d2"
  measurementId: "G-XSYK0Y9QWZ"

Depois:
  authDomain: "divulgapiedadeoficial.firebaseapp.com"
  appId: "1:440016984215:web:ff45d124a87fbc163531d2"
  measurementId: "G-8LWV1ZCW65"
```

### Arquivo alterado
- `src/lib/firebase.ts` - Atualizar `firebaseConfig` com os 3 campos corretos

### Por que isso resolve
- O `authDomain` define o redirect URI usado no popup do Google (`https://<authDomain>/__/auth/handler`)
- Com `firebaseapp.com`, o redirect URI sera `https://divulgapiedadeoficial.firebaseapp.com/__/auth/handler`
- Esse URI ja esta autorizado por padrao no Google Cloud para projetos Firebase
- Os demais campos (`appId`, `measurementId`) garantem que o app correto esta sendo referenciado

### Verificacao necessaria apos a mudanca
O Google Cloud Console (OAuth Client) deve ter nos Authorized redirect URIs:
- `https://divulgapiedadeoficial.firebaseapp.com/__/auth/handler`

E nos Authorized JavaScript origins:
- `https://divulgacaratinga.shop`
- `https://divulgapiedadeoficial.firebaseapp.com`

### Secao tecnica
- Nenhuma mudanca em `AuthContext.tsx` ou `EmailLoginForm.tsx` - o fluxo `signInWithPopup` + `signInWithIdToken` permanece identico
- A unica diferenca e o dominio usado internamente pelo Firebase SDK para montar o popup
- O `firebaseapp.com` e o dominio padrao do Firebase Auth e tende a ter o redirect URI pre-autorizado automaticamente

