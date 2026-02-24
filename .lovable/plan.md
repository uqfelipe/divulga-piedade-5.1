

# Adicionar Login com Twitter/X aos Botoes Sociais

## Resumo

Voce configurou 4 conexoes sociais no Auth0 (Apple, Facebook, Google, Twitter). O codigo ja suporta Google, Apple e Facebook. Falta adicionar o botao de Twitter/X.

## Alteracoes

### 1. `src/contexts/AuthContext.tsx`

- Adicionar `signInWithTwitter` no tipo `AuthContextType`
- Criar a funcao: `const signInWithTwitter = () => signInWithOAuth('twitter');`
- Expor no provider

### 2. `src/components/auth/SocialLoginButtons.tsx`

- Adicionar icone do X/Twitter (logo atual do Twitter)
- Adicionar o botao de Twitter na lista de providers, usando `signInWithTwitter` do AuthContext

## Detalhes Tecnicos

O Auth0 usa o connection name `twitter` para o Twitter. A funcao `signInWithOAuth('twitter')` vai redirecionar para o Auth0 que cuida do fluxo OAuth com o Twitter. O `auth0-bridge` ja esta preparado para receber qualquer provedor -- ele valida o JWT do Auth0 e extrai o email independente do provedor social usado.

**Nota importante**: O Twitter nem sempre retorna o email do usuario (depende das permissoes da conta). Se o Auth0 nao receber o email, o `auth0-bridge` vai retornar erro. Isso e uma limitacao conhecida do Twitter OAuth.

## Arquivos editados

- `src/contexts/AuthContext.tsx` - adicionar signInWithTwitter
- `src/components/auth/SocialLoginButtons.tsx` - adicionar botao Twitter/X

