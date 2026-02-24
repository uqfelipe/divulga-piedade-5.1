
# Corrigir Login Auth0: Token Opaco vs JWT

## Problema

O `Auth0Provider` no `App.tsx` esta configurado com `audience: "https://cdowwstpzmyyiacuwpti.supabase.co"`. Quando voce define um `audience`, o Auth0 retorna um **access token opaco** (nao e um JWT), a menos que exista uma API registrada no painel do Auth0 com essa mesma URL.

O `AuthContext.tsx` chama `getAccessTokenSilently()` que retorna esse token opaco e envia para a bridge. A bridge tenta validar como JWT e falha com "Invalid JWT format".

## Solucao

Usar `getIdTokenClaims()` em vez de `getAccessTokenSilently()`. O **ID Token** do Auth0 e sempre um JWT valido com as claims do usuario (email, name, picture) -- exatamente o que a bridge precisa.

## Alteracoes

### 1. `src/contexts/AuthContext.tsx` (linha ~132)

Trocar:
```
const auth0Token = await getAccessTokenSilently();
```
Por:
```
const claims = await getIdTokenClaims();
if (!claims?.__raw) {
  logger.error('No ID token available');
  setIsLoading(false);
  return;
}
const auth0Token = claims.__raw;
```

E atualizar o destructuring do `useAuth0()` para incluir `getIdTokenClaims` em vez de (ou alem de) `getAccessTokenSilently`.

### 2. `src/App.tsx` (opcional mas recomendado)

Remover a propriedade `audience` do `Auth0Provider` pois nao e necessaria para a ponte funcionar. O ID token nao depende de audience.

## Resultado

1. Apos login no Google via Auth0, o SDK retorna o ID Token (JWT)
2. O frontend envia o JWT para a bridge
3. A bridge valida o JWT com JWKS, extrai email/name/picture
4. A bridge cria/encontra o usuario Supabase e retorna a sessao
5. O header mostra o avatar do usuario em vez de "Fazer Login"
