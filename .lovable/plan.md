

## Problema

As Edge Functions `admin-delete-user` e `cleanup-orphan-storage` retornam "Failed to send a request to the Edge Function" porque usam CORS restritivo com lista de origens (`ALLOWED_ORIGINS`), enquanto as funções que funcionam corretamente (`delete-user-account`, `moderate-content`) usam `Access-Control-Allow-Origin: '*'`.

O padrão restritivo com `getCorsHeaders()` falha quando:
- A origem do navegador não corresponde exatamente (ex: com/sem www, preview URLs diferentes)
- O fallback para `ALLOWED_ORIGINS[0]` retorna uma origem diferente da do navegador, e o browser bloqueia

## Correção

Substituir o CORS restritivo por `'*'` em ambas as funções, alinhando com o padrão usado nas demais Edge Functions do projeto. A segurança é mantida pela validação de JWT + verificação de role admin no código da função.

### 1. `supabase/functions/admin-delete-user/index.ts`
- Remover `ALLOWED_ORIGINS` e `getCorsHeaders()`
- Usar constante simples:
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};
```
- Substituir `getCorsHeaders(req)` por `corsHeaders` em todo o arquivo

### 2. `supabase/functions/cleanup-orphan-storage/index.ts`
- Mesma alteração: remover `ALLOWED_ORIGINS`, `getCorsHeaders()` e usar o padrão `'*'`

Ambas já validam admin via JWT + `user_roles`, então a restrição de CORS por origem é redundante e contraproducente.

