

# Marcar como Vendido (em vez de Excluir)

## Resumo

Substituir o botao de excluir do dono da publicacao por um botao de "Marcar como Vendido". Itens marcados como vendidos nao aparecem no feed publico, mas continuam visiveis na pagina "Meus Anuncios" com uma indicacao visual de "Vendido".

---

## Como vai funcionar

1. O dono do anuncio ve um botao "Marcar como Vendido" no lugar do botao de excluir
2. Ao marcar como vendido, o item some do feed publico (pagina /sell-items e da home)
3. Na pagina "Meus Anuncios", o item continua aparecendo com um selo/badge "Vendido"
4. Admins/moderadores continuam podendo excluir qualquer anuncio

---

## Alteracoes

### 1. Migracao de banco - Adicionar coluna `is_sold`
- Nova coluna `is_sold BOOLEAN DEFAULT false` na tabela `sell_items`
- Itens com `is_sold = true` nao devem aparecer nas queries publicas

### 2. `src/hooks/useSellItems.tsx`
- Adicionar filtro `.eq('is_sold', false)` na query principal (feed publico)
- Adicionar funcao `markAsSold(itemId)` que faz UPDATE de `is_sold = true`
- Remover `deleteItem` do retorno para o dono (manter apenas para admin)

### 3. `src/hooks/useSellItemsInfiniteScroll.tsx`
- Adicionar filtro `.eq('is_sold', false)` na query (itens da home)

### 4. `src/components/sellItems/SellItemCard.tsx`
- Substituir o botao de Excluir (Trash2) por botao "Marcar como Vendido" (CheckCircle) para o dono
- Manter o botao de Excluir apenas para admin/moderador
- Adicionar prop `onMarkAsSold`
- Se o item estiver marcado como vendido, mostrar badge "Vendido" sobre o card
- Adicionar prop `isSoldView` para exibir o card em modo somente leitura (sem botao WhatsApp, sem favoritar)

### 5. `src/pages/MySellItems.tsx`
- Buscar TODOS os itens do usuario (incluindo `is_sold = true`)
- Query propria ao Supabase filtrando por `seller_id = user.id` (sem filtrar is_sold)
- Itens vendidos aparecem com visual diferenciado (badge "Vendido", opacidade reduzida)

### 6. `src/pages/SellItems.tsx`
- Sem mudancas significativas (ja filtra por `is_active = true`, agora tambem por `is_sold = false`)

### 7. `src/types/sellItem.ts`
- Adicionar `is_sold?: boolean` na interface

---

## Detalhes Tecnicos

### Migracao SQL
```text
ALTER TABLE sell_items ADD COLUMN is_sold BOOLEAN DEFAULT false;
```

### Query publica (feed)
```text
.eq('is_active', true)
.eq('is_sold', false)
```

### Query "Meus Anuncios"
```text
.eq('seller_id', user.id)
-- Sem filtro de is_sold, para mostrar todos
```

### Visual do card vendido
- Badge "Vendido" em vermelho/cinza sobre a imagem
- Opacidade reduzida no conteudo
- Sem botao "Chamar WhatsApp"
- Sem botao "Favoritar"

