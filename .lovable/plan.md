

## Ajuste do authDomain para o domínio raiz

**O que será feito:**
- Reverter o `authDomain` em `src/lib/firebase.ts` de `auth.divulgacaratinga.shop` para `divulgacaratinga.shop`.

**Pré-requisito (configuração manual no Firebase):**
Para que o popup do Google mostre `divulgacaratinga.shop` em vez de `.firebaseapp.com`, o domínio `divulgacaratinga.shop` precisa estar configurado como **domínio customizado no Firebase Hosting**, servindo o handler `/__/auth/handler`. Sem isso, o Firebase ignora o `authDomain` customizado e faz fallback para `.firebaseapp.com`.

**Checklist no Firebase Console:**
1. **Authentication > Settings > Authorized domains** -- garantir que `divulgacaratinga.shop` está listado.
2. **Hosting** -- conectar `divulgacaratinga.shop` como domínio customizado (o DNS já aponta para o Firebase, segundo você informou).
3. Aguardar que o status do domínio no Hosting fique "Connected/Active".

**Checklist no Google Cloud Console:**
1. **OAuth 2.0 Client > Authorized redirect URIs** -- incluir `https://divulgacaratinga.shop/__/auth/handler`.

**Alteração de código:**
- `src/lib/firebase.ts`: `authDomain: "divulgacaratinga.shop"`

Depois de aprovado, faço a alteração no código imediatamente.

