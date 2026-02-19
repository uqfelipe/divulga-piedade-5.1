
# Correção: Denúncias não aparecem no painel admin

## Causa raiz identificada

A query da aba "Denúncias" usa sintaxe de join do PostgREST (`sell_items!inner(...)`), que **exige uma foreign key declarada** entre as tabelas. A tabela `sell_item_reports` não possui nenhuma FK para `sell_items` — confirmado pela consulta ao banco que retornou zero constraints.

Erro retornado pela API:
```
"Could not find a relationship between 'sell_item_reports' and 'sell_items' in the schema cache"
```

## Duas correções simultâneas

### 1. Migration SQL — adicionar foreign key

Adicionar a constraint que estava faltando:

```sql
ALTER TABLE public.sell_item_reports
  ADD CONSTRAINT sell_item_reports_sell_item_id_fkey
  FOREIGN KEY (sell_item_id)
  REFERENCES public.sell_items(id)
  ON DELETE CASCADE;
```

O `ON DELETE CASCADE` é importante: se um anúncio for deletado, suas denúncias somem automaticamente — sem denúncias órfãs no banco.

### 2. Reescrever a query em `AdminSellItems.tsx`

A query atual tenta buscar os dados de `sell_items` como sub-seleção via join PostgREST. Mesmo com a FK adicionada, existe um segundo problema: **a query não faz GROUP BY**, então retorna uma linha por denúncia individual ao invés de uma linha agrupada por item com contagem.

A abordagem correta é fazer **duas queries separadas** e depois combinar os dados em memória no frontend:

**Query 1** — buscar todas as denúncias de `sell_item_reports`:
```ts
supabase.from('sell_item_reports').select('sell_item_id, created_at')
```

**Query 2** — buscar os dados dos itens denunciados de `sell_items` com os IDs coletados:
```ts
supabase.from('sell_items')
  .select('id, title, seller_name, seller_avatar, seller_id, is_active, images')
  .in('id', uniqueItemIds)
```

Depois, agrupa-se em memória para calcular `report_count` e `last_reported_at` por `sell_item_id`.

## Por que duas queries e não um join?

- PostgREST join funciona quando há FK, mas o agrupamento (`COUNT`, `MAX`) **não é suportado via PostgREST** — precisaria de uma view SQL ou RPC. Duas queries simples são mais diretas e sem depender de SQL customizado adicional.
- A query de `sell_item_reports` já tem RLS correta para admins (`SELECT` permitido).
- A query de `sell_items` tem política `Admins can do everything` que inclui SELECT.

## Arquivos alterados

| Arquivo | Ação |
|---|---|
| `supabase/migrations/[nova].sql` | Adiciona foreign key `sell_item_reports.sell_item_id → sell_items.id ON DELETE CASCADE` |
| `src/components/admin/AdminSellItems.tsx` | Reescreve `fetchReports()` para usar duas queries separadas e agrupamento em memória |

## Comportamento após a correção

A aba "Denúncias" exibirá corretamente todos os itens denunciados, agrupados por anúncio, com contagem de denúncias, status e ações de restaurar/excluir/limpar.
