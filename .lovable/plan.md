
# Alerta de loja expirada com pagamento via MisticPay

## Resumo
Quando a loja estiver com `data_expirar` no passado, exibir um banner/alerta na pagina `/gerenciar-loja` informando que a loja esta expirada e invisivel. O usuario podera pagar R$ 60,00 mensais via PIX (MisticPay) diretamente na pagina para renovar.

## Alteracoes

### 1. Modificar `src/hooks/useManageStore.ts`
- Incluir `data_expirar` no tipo `StoreBusiness`
- A query ja busca `*` da tabela `business_profiles`, entao o campo ja vem - so precisa tipar

### 2. Modificar `src/pages/ManageStore.tsx`
- Verificar se `business.data_expirar` existe e esta no passado
- Se expirado, exibir um Card de alerta vermelho/amarelo acima das abas com:
  - Icone de alerta
  - Mensagem: "Sua loja esta expirada e nao esta visivel para os clientes"
  - Botao "Renovar por R$ 60,00/mes" que navega para a pagina de pagamento de renovacao
- A loja continua editavel (as abas funcionam normalmente), apenas o alerta fica visivel

### 3. Criar edge function `supabase/functions/create-business-renewal/index.ts`
Nova edge function que:
- Recebe `business_id` e `business_name` no body
- Verifica autenticacao do usuario
- Verifica que o usuario tem permissao de editar a loja (via `can_edit_business`)
- Cria um pagamento de R$ 60,00 via MisticPay API
- Salva o pagamento na tabela `sell_item_payments` com `sell_item_data` contendo `{ type: "business_renewal", business_id, business_name }`
- Retorna os dados do PIX (QR code, copia-e-cola)

### 4. Criar `src/pages/BusinessRenewalPayment.tsx`
Pagina de pagamento similar ao `SellItemPayment.tsx`:
- Mostra o QR Code PIX para R$ 60,00
- Botao de copiar codigo PIX
- Verificacao automatica do status a cada 10 segundos via `check-sell-payment`
- Quando pago, redireciona de volta para `/gerenciar-loja`

### 5. Modificar `supabase/functions/misticpay-webhook/index.ts`
- Apos encontrar o pagamento confirmado, verificar se `sell_item_data.type === "business_renewal"`
- Se for renovacao de loja:
  - Atualizar `data_expirar` na `business_profiles` para +30 dias a partir de agora
  - Registrar no `payment_history` da loja via RPC `add_payment_record`
  - Enviar notificacao ao usuario: "Sua loja foi renovada com sucesso!"
  - NAO criar sell_item (que e o fluxo normal para anuncios)

### 6. Modificar `src/routes/index.tsx`
- Adicionar rota protegida `/gerenciar-loja/renovar`

### 7. Modificar `supabase/config.toml`
- Adicionar configuracao para a nova edge function (nao precisa de `verify_jwt = false` pois usa auth)

## Detalhes tecnicos

- O valor fixo de R$ 60,00 e definido tanto na edge function quanto no frontend
- Reutiliza a tabela `sell_item_payments` para armazenar o pagamento, distinguindo pelo campo `sell_item_data.type`
- Reutiliza a edge function `check-sell-payment` existente para verificar status
- O webhook diferencia o tipo de pagamento pelo campo `type` dentro do `sell_item_data`
- Ao confirmar pagamento, o webhook atualiza `data_expirar = now() + 30 dias` na loja

## Fluxo do usuario

```text
/gerenciar-loja
  -> Loja expirada? Mostra alerta vermelho
  -> Clica "Renovar por R$ 60,00/mês"
  -> /gerenciar-loja/renovar (pagina de pagamento PIX)
  -> Escaneia QR Code ou copia codigo PIX
  -> Paga no app do banco
  -> Webhook confirma -> atualiza data_expirar +30 dias
  -> Redireciona para /gerenciar-loja com loja renovada
```
