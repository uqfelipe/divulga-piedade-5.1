

# Gerar Email Unico para Login Facebook sem Email

## Problema
O Facebook nem sempre retorna o email do usuario. Quando isso acontece, o `auth0-bridge` retorna erro porque precisa de um email para criar/buscar o usuario no Supabase.

## Solucao
Em vez de retornar erro quando o email esta ausente, gerar um email unico baseado no `sub` do Auth0 (identificador unico do usuario no provedor). Formato: `fb_<hash>@noemail.divulgapiedade.app`

## Alteracao

### `supabase/functions/auth0-bridge/index.ts`

Substituir o bloco que retorna erro quando nao ha email (linhas 110-115) por logica que gera um email unico:

```text
// Antes (retorna erro):
if (!email) {
  return new Response(
    JSON.stringify({ error: "Auth0 token must contain an email claim" }),
    ...
  );
}

// Depois (gera email unico):
let finalEmail = email;
if (!finalEmail) {
  // Gerar email unico baseado no auth0 sub (ex: facebook|123456)
  const sanitizedSub = auth0Sub.replace(/[^a-zA-Z0-9]/g, '_');
  finalEmail = `${sanitizedSub}@noemail.divulgapiedade.app`;
  console.log("No email from provider, using generated:", finalEmail);
}
```

- Usar `finalEmail` em vez de `email` no restante da funcao (lookup no profiles, criacao de usuario, etc.)
- O `auth0Sub` ja contem um ID unico por provedor (ex: `facebook|123456789`), garantindo que cada usuario tenha um email unico e deterministico
- Se o mesmo usuario logar novamente, o mesmo email sera gerado, encontrando o perfil existente

## Detalhes Tecnicos

- O email gerado segue o formato `facebook_123456789@noemail.divulgapiedade.app`
- E deterministico: mesmo `sub` = mesmo email = mesmo usuario no Supabase
- Nao colide com emails reais
- O usuario pode depois atualizar seu email no perfil se quiser

## Arquivo editado
- `supabase/functions/auth0-bridge/index.ts`

