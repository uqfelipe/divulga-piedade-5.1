
# Aprovação Manual de Pagamentos no Admin

## Contexto

Existem pagamentos de `promotion_ad` com status `pending` na tabela `sell_item_payments` (ex: R$ 100,00 pendente). Quando o webhook do MisticPay não dispara (por falha de rede, teste manual, etc.), o admin precisa poder confirmar o pagamento manualmente para que o anúncio seja criado.

## Situação Atual

A aba "Aguardando" em `AdminAdvertisements.tsx` mostra apenas anúncios que **já foram criados** na tabela `advertisements` com `active = false`. Não há visibilidade de pagamentos ainda `pending` em `sell_item_payments`.

## O que será criado

### Nova aba "Pagamentos" dentro de AdminAdvertisements

Uma terceira aba chamada **"Pagamentos Pendentes"** que:

1. Busca todos os registros de `sell_item_payments` onde `sell_item_data->>'type' = 'promotion_ad'` e `status = 'pending'`
2. Exibe para cada um:
   - Título do anúncio
   - Valor (R$ 100,00)
   - Data de criação
   - Status do pagamento
   - Prévia da imagem (se disponível)
3. Botão **"Aprovar Pagamento"** que executa manualmente o mesmo fluxo do webhook:
   - Atualiza o `sell_item_payments` para `status = 'completed'` e `paid_at = now()`
   - Insere o registro na tabela `advertisements` com `active = false` (aguardando revisão do banner)
   - Envia notificação ao usuário: "Seu pagamento foi confirmado! Aguarde aprovação do banner."
4. Botão **"Rejeitar"** que marca como `status = 'rejected'` e notifica o usuário

### Fluxo após aprovação manual

```text
Admin clica "Aprovar Pagamento"
    → sell_item_payments.status = 'completed'
    → advertisements INSERT (active = false)
    → Notificação ao usuário: "Pagamento confirmado, banner em análise"
    → Anúncio aparece na aba "Aguardando" para aprovação do banner
    → Admin pode então Aprovar/Rejeitar o banner na aba "Aguardando"
```

## Detalhes Técnicos

### Arquivo a editar: `src/components/admin/AdminAdvertisements.tsx`

- Adicionar interface `PendingPayment` para os dados da tabela `sell_item_payments`
- Adicionar estado `pendingPayments` + função `fetchPendingPayments`
- Adicionar aba "Pagamentos" com badge de contagem
- Implementar `approvePayment(payment)`:
  - `supabase.from('sell_item_payments').update({ status: 'completed', paid_at: new Date().toISOString() }).eq('id', payment.id)`
  - `supabase.from('advertisements').insert({ title, image_url, redirect_url, active: false, user_id, expires_at: now+24h })`
  - `supabase.rpc('create_notification', { ... })`
- Implementar `rejectPayment(payment)`:
  - `supabase.from('sell_item_payments').update({ status: 'rejected' }).eq('id', payment.id)`
  - Notifica o usuário que o pagamento foi recusado (pode avisá-lo para contato)

### Nenhuma migração de banco necessária

A lógica usa apenas tabelas e funções já existentes:
- `sell_item_payments` — leitura e atualização
- `advertisements` — inserção
- `create_notification` — RPC existente

### Segurança

O componente `AdminAdvertisements` já é protegido pela rota `/admin` que exige role `admin`. Todas as operações usam o client Supabase autenticado, respeitando as RLS policies que permitem admins tudo nas tabelas relevantes.
