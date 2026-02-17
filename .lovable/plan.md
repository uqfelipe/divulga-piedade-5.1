

# Compra do Selo Verificado

Adicionar a opcao para usuarios comprarem o selo de verificado diretamente no app, usando o fluxo de pagamento PIX ja existente (MisticPay).

---

## Como vai funcionar

1. Na pagina de perfil, usuarios nao verificados verao um botao "Obter Verificado"
2. Ao clicar, abre uma pagina de pagamento com QR Code PIX (mesmo fluxo dos anuncios)
3. Apos confirmacao do pagamento, o webhook atualiza `is_verified = true` no perfil
4. O selo verificado aparece automaticamente no perfil e nos cards

---

## Alteracoes necessarias

### 1. Nova pagina: `src/pages/VerifiedPayment.tsx`
- Pagina de pagamento PIX dedicada para compra do verificado
- Reutiliza o mesmo layout do `SellItemPayment.tsx` (QR Code, copia-e-cola, auto-check)
- Valor fixo (ex: R$ 9,90)
- Chama a edge function `create-sell-payment` com type `"verified_badge"`

### 2. Nova edge function: `supabase/functions/create-verified-payment/index.ts`
- Cria pagamento PIX via MisticPay com valor fixo
- Salva na tabela `sell_item_payments` com `sell_item_data: { type: "verified_badge" }`
- Verifica se o usuario ja e verificado (evitar pagamento duplicado)

### 3. Atualizar webhook: `supabase/functions/misticpay-webhook/index.ts`
- Adicionar tratamento para `type === "verified_badge"`
- Ao confirmar pagamento: atualizar `profiles.is_verified = true`
- Enviar notificacao de sucesso ao usuario

### 4. Atualizar `src/components/profile/ProfileHeader.tsx`
- Adicionar botao "Obter Verificado" para usuarios nao verificados
- Ao lado do nome, exibir o badge se verificado ou o botao de compra se nao

### 5. Adicionar rota em `src/routes/index.tsx`
- Nova rota protegida: `/verificado-pagamento` -> `VerifiedPayment`

---

## Detalhes Tecnicos

### Edge Function `create-verified-payment`
```text
- Autenticacao obrigatoria
- Verifica se usuario ja e verificado -> retorna erro
- Verifica se ja tem pagamento pendente para verificado -> retorna existente
- Cria transacao MisticPay com valor R$ 9,90
- Salva em sell_item_payments com sell_item_data: { type: "verified_badge" }
```

### Webhook (trecho novo no misticpay-webhook)
```text
- Se paymentType === "verified_badge":
  - UPDATE profiles SET is_verified = true WHERE id = payment.user_id
  - Criar notificacao: "Seu perfil foi verificado!"
```

### Pagina VerifiedPayment
```text
- Mesmo padrao visual do SellItemPayment
- Mostra beneficios do verificado (selo no perfil, destaque, nao pode mudar nome)
- QR Code PIX + copia-e-cola
- Auto-check a cada 10s
- Redireciona para /profile apos confirmacao
```

### Botao no ProfileHeader
```text
- Se !isVerified: mostrar botao com icone de selo + "Obter Verificado"
- Ao clicar: navigate('/verificado-pagamento')
- Estilo: badge dourado/primario, discreto mas visivel
```

---

## Prioridades

1. Criar edge function `create-verified-payment`
2. Atualizar webhook para tratar `verified_badge`
3. Criar pagina `VerifiedPayment.tsx`
4. Adicionar rota
5. Adicionar botao no `ProfileHeader`

