

## Corrigir erro intermitente "Ops! Algo deu errado" na pagina /sell-items

### Problema
A pagina /sell-items mostra "Ops! Algo deu errado" de vez em quando, mas funciona ao recarregar. Isso acontece porque:

1. **Falha ao carregar chunk JS** - Todas as paginas usam `lazy(() => import(...))`. Se a conexao falhar momentaneamente, o import do chunk falha e o ErrorBoundary captura o erro. Ao recarregar, o navegador tenta novamente e funciona.
2. **Dados potencialmente nulos** - Campos como `seller_name`, `description`, `location` podem ser nulos em casos raros, causando crash ao acessar `.charAt()`, `.toLowerCase()`, etc.

### Solucao

**1. Adicionar retry automatico nos lazy imports (`src/routes/index.tsx`)**

Criar uma funcao helper `lazyWithRetry` que tenta carregar o chunk ate 3 vezes antes de falhar:

```text
function lazyWithRetry(importFn: () => Promise<any>, retries = 3) {
  return lazy(() => {
    return new Promise((resolve, reject) => {
      const attempt = (retriesLeft: number) => {
        importFn()
          .then(resolve)
          .catch((error: Error) => {
            if (retriesLeft <= 0) {
              reject(error);
              return;
            }
            setTimeout(() => attempt(retriesLeft - 1), 1000);
          });
      };
      attempt(retries);
    });
  });
}
```

Substituir todos os `lazy(() => import(...))` por `lazyWithRetry(() => import(...))`.

**2. Adicionar null checks defensivos no SellItemCard (`src/components/sellItems/SellItemCard.tsx`)**

- `item.seller_name?.charAt(0)` em vez de `item.seller_name.charAt(0)`
- Verificacoes similares para outros campos

**3. Adicionar null checks no useSellItems (`src/hooks/useSellItems.tsx`)**

- Proteger `filterItems` contra campos nulos: `item.title?.toLowerCase()`, `item.description?.toLowerCase()`, etc.
- Proteger a conversao de data: verificar se `item.date` existe antes de `new Date(item.date)`

**4. Remover `useConsolidatedRealtime()` duplicado do SellItems.tsx**

O hook ja e chamado globalmente no `App.tsx` via `RealtimeProvider`. A chamada duplicada em `SellItems.tsx` cria subscricoes WebSocket desnecessarias.

### Arquivos a modificar

- `src/routes/index.tsx` - Adicionar `lazyWithRetry` com retry automatico
- `src/components/sellItems/SellItemCard.tsx` - Null checks defensivos
- `src/hooks/useSellItems.tsx` - Null checks nos filtros e processamento de dados
- `src/pages/SellItems.tsx` - Remover `useConsolidatedRealtime()` duplicado

