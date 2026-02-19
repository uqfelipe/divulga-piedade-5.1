
# Nova Aba "Denúncias" no Painel Admin

## Contexto

A tabela `sell_item_reports` já existe e contém dados reais. O trigger de auto-ocultação após 10 denúncias está ativo. Hoje, o admin **não tem nenhuma interface** para:
- Ver quais itens foram denunciados
- Ver quantas denúncias cada item recebeu
- Restaurar itens ocultados automaticamente pelo trigger

## O que será construído

Uma nova aba **"Denúncias"** dentro do componente `AdminSellItems.tsx`, adicionada como sub-aba (tab interna), mantendo a aba principal "Anúncios" intacta e sem criar nova rota.

### Interface da nova aba

**Tabela de itens denunciados** com as seguintes colunas:

| Coluna | Detalhe |
|---|---|
| Foto | Thumbnail clicável (abre lightbox) |
| Título | Nome do anúncio (truncado) |
| Vendedor | Avatar + nome |
| Denúncias | Badge com contagem (vermelho quando >= 10) |
| Status | "Ativo" / "Oculto pelo trigger" / "Oculto manualmente" |
| Última denúncia | Data relativa (ex: "há 2 dias") |
| Ações | Restaurar (Eye) + Excluir (Trash) + Limpar denúncias (X) |

**Cards de resumo no topo:**
- Total de itens denunciados
- Itens ocultados automaticamente (com >= 10 denúncias e `is_active = false`)
- Denúncias nas últimas 24h

### Lógica de dados

A query fará um **JOIN entre `sell_item_reports` e `sell_items`**, agrupando por `sell_item_id` e contando as denúncias. Será ordenada por `report_count DESC` para mostrar os mais críticos primeiro.

```sql
-- Lógica equivalente da query
SELECT 
  sir.sell_item_id,
  COUNT(sir.id) as report_count,
  MAX(sir.created_at) as last_reported_at,
  si.title, si.seller_name, si.seller_avatar,
  si.is_active, si.images, si.seller_id
FROM sell_item_reports sir
LEFT JOIN sell_items si ON si.id = sir.sell_item_id
GROUP BY sell_item_id, ...
ORDER BY report_count DESC
```

### Ações disponíveis para o admin

1. **Restaurar item** (`Eye` → `is_active = true`): Ativa o anúncio que foi ocultado pelo trigger. O item volta a aparecer para os usuários.

2. **Excluir item** (`Trash`): Remove permanentemente o anúncio da plataforma.

3. **Limpar denúncias** (`X`): Deleta todos os registros de `sell_item_reports` para aquele item (útil se as denúncias forem falsas/abusivas). Se o item estiver oculto, oferece a opção de restaurar junto.

## Arquivos alterados

| Arquivo | Ação |
|---|---|
| `src/components/admin/AdminSellItems.tsx` | Adicionada sub-aba "Denúncias" com tabela, cards de resumo e ações |

Nenhum outro arquivo precisa ser alterado. O `Admin.tsx` (que importa `AdminSellItems`) não muda, pois a nova funcionalidade estará contida dentro do componente existente como uma tab interna.

## Segurança

- A query de `sell_item_reports` com `SELECT` para admin já está coberta pela RLS: `"Admins can view all sell item reports"` → `has_role(auth.uid(), 'admin')` ✅
- O `DELETE` em `sell_item_reports` não tem política explícita para admin além do bloqueio padrão — precisará ser feito via service role ou via `is_admin_or_moderator`. A RLS atual bloqueia DELETE para todos. Isso será resolvido chamando a função `supabase.from('sell_item_reports').delete()` — que funciona pois a política `Admins can do everything` existe via `has_role(auth.uid(), 'admin')` na tabela... 

Verificando: A tabela `sell_item_reports` tem as políticas:
- `SELECT` → apenas para próprio reporter ou admin ✅
- `INSERT` → apenas para próprio reporter ✅
- Sem política de `DELETE` para admin ❌

Será necessária uma **migration SQL pequena** para adicionar a política de DELETE para admins na tabela `sell_item_reports`:

```sql
CREATE POLICY "Admins can delete sell item reports"
ON public.sell_item_reports
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));
```

## Resumo dos arquivos

| Arquivo | Ação |
|---|---|
| `supabase/migrations/[nova].sql` | Adiciona política DELETE para admins em `sell_item_reports` |
| `src/components/admin/AdminSellItems.tsx` | Nova aba interna "Denúncias" com tabela e ações |
