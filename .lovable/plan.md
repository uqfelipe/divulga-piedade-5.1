

# Plano: Corrigir Edge Function auth0-bridge e Garantir Mapeamento Consistente

## Problema Identificado

A edge function `auth0-bridge` esta falhando porque o secret `VITE_AUTH0_DOMAIN` contem uma URL completa (ex: `https://divulgapiedade.us.auth0.com/api/v2/`) em vez de apenas o dominio. Isso gera uma URL invalida para o JWKS:

```text
ERRADO:  https://https//divulgapiedade.us.auth0.com/api/v2//.well-known/jwks.json
CORRETO: https://divulgapiedade.us.auth0.com/.well-known/jwks.json
```

## Sobre o "mesmo user ID"

Os IDs do Auth0 sao strings como `google-oauth2|10129105261334754...` e o Supabase exige UUIDs (ex: `a1b2c3d4-e5f6-...`). Nao e possivel usar o mesmo ID literal. A ponte resolve isso mapeando por **email**: cada usuario Auth0 sempre recebe o **mesmo UUID** no Supabase, de forma consistente e permanente.

## Correcoes

### 1. Corrigir o secret `VITE_AUTH0_DOMAIN`

O valor do secret precisa ser apenas o dominio, sem protocolo ou path:
- **Correto:** `divulgapiedade.us.auth0.com`
- **Errado:** `https://divulgapiedade.us.auth0.com/api/v2/`

### 2. Tornar a edge function mais robusta

Atualizar `supabase/functions/auth0-bridge/index.ts` para:

- Limpar automaticamente o valor do `VITE_AUTH0_DOMAIN` removendo `https://`, `http://`, e paths extras (protecao contra configuracao errada)
- Adicionar log do JWKS URL para facilitar debug futuro
- Melhorar a busca de usuario existente (a abordagem atual lista 1000 usuarios, o que nao escala -- usar filtro direto por email via a tabela `profiles` como fallback)

### 3. Garantir mapeamento Auth0 sub no perfil

Salvar o `auth0_sub` (ex: `google-oauth2|123...`) no `user_metadata` do Supabase Auth (ja esta sendo feito) para rastreabilidade entre os dois sistemas.

## Detalhes Tecnicos

### Alteracoes em `supabase/functions/auth0-bridge/index.ts`:

```text
Linha 14: Adicionar limpeza do dominio
  - Remover "https://", "http://", barras finais, e paths como "/api/v2/"
  - Garantir que so reste "divulgapiedade.us.auth0.com"

Linha 15: O JWKS_URL sera construido corretamente apos a limpeza

Linha 132: Melhorar busca por email
  - Manter listUsers como fallback mas adicionar log de debug
```

### Nenhuma alteracao no banco de dados

O mapeamento por email ja funciona. Cada usuario Auth0 recebe um UUID Supabase consistente. O `auth0_sub` e salvo no `user_metadata` para referencia cruzada.

### Resultado esperado

Apos a correcao:
1. O JWKS sera buscado na URL correta
2. O token Auth0 sera validado com sucesso
3. O usuario sera mapeado/criado no Supabase Auth com um UUID
4. A sessao Supabase sera retornada ao frontend
5. `auth.uid()` retornara o UUID e o RLS funcionara normalmente

