

## Problema

A Edge Function `cleanup-orphan-storage` não está listada em `supabase/config.toml`. Sem essa entrada, o Supabase não reconhece a função e retorna "Failed to send a request to the Edge Function".

## Correção

Adicionar a seguinte entrada ao final de `supabase/config.toml`:

```toml
[functions.cleanup-orphan-storage]
verify_jwt = false
```

Isso é seguro porque a função já valida internamente que o chamador é admin via JWT + verificação na tabela `user_roles`.

Após a edição, a função será re-deployed automaticamente pelo Lovable.

