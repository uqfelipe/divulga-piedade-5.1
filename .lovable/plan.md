

## Trocar o authDomain do Firebase

### O que sera feito

Alterar o campo `authDomain` no arquivo `src/lib/firebase.ts` de `divulgapiedadeoficial.firebaseapp.com` para `divulgacaratinga.shop`.

Isso fara com que o popup de login do Google mostre `divulgacaratinga.shop` na barra de endereco em vez do dominio padrao do Firebase.

### Arquivo alterado

**`src/lib/firebase.ts`** (linha 6):
- De: `authDomain: "divulgapiedadeoficial.firebaseapp.com"`
- Para: `authDomain: "divulgacaratinga.shop"`

### Pre-requisito importante

Para que o dominio personalizado funcione no popup do Firebase Auth, voce precisa ter configurado no **Firebase Console**:

1. Va em **Firebase Console > Authentication > Settings > Authorized domains**
2. Adicione `divulgacaratinga.shop` na lista de dominios autorizados
3. Certifique-se de que o dominio `divulgacaratinga.shop` tem um redirecionamento configurado para `/__/auth/handler` do Firebase (isso requer que o Firebase Hosting esteja conectado ao dominio, ou que voce tenha um proxy configurado)

Sem essa configuracao, o popup de login pode dar erro ao redirecionar.

