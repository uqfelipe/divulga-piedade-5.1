

## Problema

Os logs mostram que a função `cleanup-orphan-storage` faz boot e shutdown repetidamente sem executar nenhuma lógica (nenhum log "Admin authorized" ou resultado de deleção). Isso indica que a requisição CORS preflight está falhando.

O header `Access-Control-Allow-Headers` está incompleto — faltam os headers que o SDK Supabase envia automaticamente:
- `x-supabase-client-platform`
- `x-supabase-client-platform-version`  
- `x-supabase-client-runtime`
- `x-supabase-client-runtime-version`

O browser envia o preflight OPTIONS com esses headers, a função não os permite, e o browser bloqueia o POST real.

## Correção

Atualizar o `Access-Control-Allow-Headers` em `supabase/functions/cleanup-orphan-storage/index.ts` para incluir todos os headers necessários:

```typescript
return {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cleanup-secret, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};
```

Após a edição, a função será re-deployed automaticamente e o botão "Executar Limpeza de Órfãos" deve funcionar.

