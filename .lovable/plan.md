

## Trocar o authDomain para divulgapiedadeoficial.web.app

### Problema atual
O popup do Google mostra "Prosseguir para divulgapiedadeoficial.firebaseapp.com" porque o `authDomain` no Firebase config aponta para esse dominio.

### O que sera feito

Alterar o `authDomain` em `src/lib/firebase.ts` para `divulgapiedadeoficial.web.app`. Esse dominio ja possui o endpoint `/__/auth/handler` configurado automaticamente pelo Firebase Hosting, entao o popup do Google vai mostrar "Prosseguir para divulgapiedadeoficial.web.app".

### Arquivo alterado

**`src/lib/firebase.ts`** (linha 6):
- De: `authDomain: "divulgapiedadeoficial.firebaseapp.com"`
- Para: `authDomain: "divulgapiedadeoficial.web.app"`

### Pre-requisito obrigatorio (voce precisa fazer manualmente)

Antes de testar, va no **Google Cloud Console**:

1. Acesse **APIs e Servicos > Credenciais**
2. Edite o OAuth Client ID (`440016984215-...`)
3. Em **URIs de redirecionamento autorizados**, adicione:
   - `https://divulgapiedadeoficial.web.app/__/auth/handler`
4. Em **Origens JavaScript autorizadas**, adicione:
   - `https://divulgapiedadeoficial.web.app`
   - `https://divulgapiedade.com`
5. Salve as alteracoes

Sem isso, o erro `redirect_uri_mismatch` vai continuar aparecendo.

### Sobre usar o dominio personalizado (divulgapiedade.com)

Para mostrar `divulgapiedade.com` no popup seria necessario:
- Conectar o dominio personalizado ao Firebase Hosting (para que `divulgapiedade.com/__/auth/handler` funcione)
- Isso e mais complexo e requer configuracao de DNS e Firebase Hosting

A opcao `divulgapiedadeoficial.web.app` e a mais simples e funciona sem configuracoes extras de hosting.

