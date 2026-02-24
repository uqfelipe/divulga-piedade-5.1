

# Atualizar Domínio do Clerk no Supabase

## Problema
O arquivo `supabase/config.toml` ainda referencia a instância antiga do Clerk (`composed-cicada-14.clerk.accounts.dev`). Isso faz com que o Supabase rejeite os tokens JWT da nova instância (`loved-bengal-82`), causando falha nas queries protegidas por RLS.

## Alteracao

**Arquivo:** `supabase/config.toml`

Atualizar a linha:
```
domain = "composed-cicada-14.clerk.accounts.dev"
```
Para:
```
domain = "loved-bengal-82.clerk.accounts.dev"
```

## Importante
Alem desta alteracao no codigo, voce tambem precisa atualizar manualmente no **Supabase Dashboard**:
1. Va em **Authentication > Third-Party Auth**
2. Atualize o **JWKS URL** para: `https://loved-bengal-82.clerk.accounts.dev/.well-known/jwks.json`

Sem essa configuracao no dashboard, os dados continuarao nao aparecendo apos o login.
