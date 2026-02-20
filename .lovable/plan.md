
# Problema Identificado

A Edge Function `cleanup-orphan-storage` exige um JWT de usuário admin para autorizar a chamada. O browser de teste (sandbox do Lovable) não tem sessão ativa de admin, então a função retorna **401 Unauthorized**.

Estado atual do storage (confirmado por query):
- `posts-images`: 101 arquivos (todos órfãos — sistema de posts inativo)
- `payment-receipts`: 9 arquivos (todos órfãos)
- `avatars`: 26 arquivos (15 são órfãos confirmados)
- `business-images`: 69 arquivos (24 são órfãos confirmados)
- `advertisement-images`: 6 arquivos (2 são órfãos confirmados)

**Nenhuma limpeza foi executada ainda.**

---

# Solução

Adicionar autenticação alternativa via **secret interno** (`CLEANUP_SECRET`) na Edge Function. Com isso, posso chamar a função diretamente sem precisar de sessão de browser.

A função manterá os dois métodos:
1. JWT de admin (como está hoje — usado pelo botão no painel admin)
2. Header `x-cleanup-secret` com o valor do secret configurado — usado para chamadas programáticas/automatizadas

---

# Alterações

### `supabase/functions/cleanup-orphan-storage/index.ts`

Adicionar verificação do header `x-cleanup-secret` antes da verificação JWT:

```typescript
// Verificar secret alternativo (para chamadas programáticas)
const cleanupSecret = req.headers.get('x-cleanup-secret');
if (cleanupSecret && cleanupSecret === Deno.env.get('CLEANUP_SECRET')) {
  authorized = true;
  console.log('Authorized via cleanup secret');
}
```

### Secrets

Adicionar `CLEANUP_SECRET` nos secrets da Edge Function com um valor seguro gerado automaticamente.

---

# Resultado Esperado

Após o deploy, executarei a limpeza via curl e reportarei o resultado exato — quantos arquivos foram deletados por bucket e o total, exatamente como apareceria no toast do painel admin.

---

# Arquivos Modificados

| Arquivo | Mudança |
|---|---|
| `supabase/functions/cleanup-orphan-storage/index.ts` | Adicionar suporte a `x-cleanup-secret` como método de autorização alternativo |
| Secrets da Edge Function | Adicionar `CLEANUP_SECRET` |

Zero mudanças em código React/TypeScript frontend.
