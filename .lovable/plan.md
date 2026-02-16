
# Mostrar itens pendentes de pagamento em "Meus Anuncios"

## O que sera feito

Na pagina "Meus Anuncios" (`/my-sell-items`), alem dos anuncios ja publicados, tambem serao exibidos os itens com pagamento pendente (da tabela `sell_item_payments` com status `pending`). Esses itens aparecerao com um badge "Aguardando Pagamento" e um botao para retomar o pagamento.

## Alteracoes

### 1. Pagina MySellItems.tsx

- Buscar registros da tabela `sell_item_payments` com `status = 'pending'` do usuario logado
- Renderizar uma secao separada no topo da lista com os itens pendentes
- Cada card pendente mostrara:
  - Titulo e preco do item (extraidos do campo `sell_item_data` JSONB)
  - Badge amarelo "Aguardando Pagamento"
  - Valor da taxa
  - Botao "Pagar agora" que redireciona para a pagina de pagamento com os dados ja preenchidos

### 2. Componente PendingPaymentCard (novo)

Criar `src/components/sellItems/PendingPaymentCard.tsx`:
- Card simples que exibe os dados do anuncio pendente
- Badge com status "Aguardando Pagamento"
- Mostra o valor da taxa (R$ 2,00 ou R$ 5,90)
- Botao para retomar o pagamento (navega para `/sell-item-payment` com os dados do payment existente)
- Botao para cancelar/excluir o pagamento pendente

### 3. Pagina SellItemPayment.tsx

- Ajustar para aceitar um `paymentId` existente via `location.state` para retomar um pagamento ja criado ao inves de criar um novo
- Se receber `paymentId`, buscar os dados do pagamento existente da tabela e exibir o QR Code sem criar nova transacao

---

### Detalhes tecnicos

**Novo arquivo:**
- `src/components/sellItems/PendingPaymentCard.tsx` - card para exibir item pendente com acao de pagamento

**Arquivos modificados:**
- `src/pages/MySellItems.tsx` - adicionar query para buscar `sell_item_payments` pendentes e renderizar os cards
- `src/pages/SellItemPayment.tsx` - suportar retomada de pagamento existente via `paymentId` no state
