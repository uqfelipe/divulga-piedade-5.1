

# Corrigir duplicatas e mudar detalhes para inline

## Problemas identificados

1. **Duplicatas reais no banco**: O usuario criou multiplos pagamentos para o mesmo anuncio (provavelmente clicando varias vezes no botao). Existem 3 registros pendentes com os mesmos dados.
2. **Modal de detalhes**: O usuario quer que os detalhes aparecam inline abaixo do card, nao em um modal.

## Solucao

### 1. Deduplicar pagamentos pendentes (`src/pages/MySellItems.tsx`)

- Agrupar os pagamentos pendentes pelo titulo do item (`sell_item_data.title`)
- Manter apenas o mais recente de cada grupo (ja vem ordenado por `created_at DESC`)
- Isso evita mostrar 3 cards identicos

### 2. Prevenir criacao duplicada (`src/pages/SellItemPayment.tsx`)

- Antes de criar um novo pagamento, verificar se ja existe um pendente para o mesmo item do usuario
- Se existir, reutilizar o pagamento existente ao inves de criar um novo

### 3. Trocar Dialog por Collapsible inline (`src/components/sellItems/PendingPaymentCard.tsx`)

- Remover o `Dialog` e suas importacoes
- Substituir pelo componente `Collapsible` do Radix UI (ja instalado)
- Ao clicar em "Detalhes", expandir uma secao abaixo do card mostrando:
  - Carousel de imagens
  - Descricao, preco, localizacao, categoria
  - Botao "Pagar e Publicar"
- Clicar novamente em "Detalhes" fecha a secao

### Detalhes tecnicos

**Arquivos modificados:**
- `src/components/sellItems/PendingPaymentCard.tsx` — remover Dialog, usar Collapsible com estado toggle para expandir detalhes inline
- `src/pages/MySellItems.tsx` — deduplicar pagamentos por titulo do item antes de renderizar
- `src/pages/SellItemPayment.tsx` — verificar pagamento existente antes de criar novo

