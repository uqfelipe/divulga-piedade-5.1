
# Adicionar Anúncio de Promoção Pago (R$ 100,00)

## Visão Geral

Criar um fluxo completo que permite qualquer usuário autenticado pagar R$ 100,00 via PIX para ter sua promoção exibida no carrossel de anúncios da tela inicial (o banner que já existe). O admin ainda controla quais ficam ativos.

## Como funciona hoje

O carrossel na tela inicial (`RandomAdvertisement.tsx`) exibe registros da tabela `advertisements` onde `active = true`. Hoje, só admins podem inserir anúncios via painel `/admin` → aba "Promoções".

## O que será criado

### 1. Página de criação do anúncio de promoção (`/anunciar-promocao`)
Nova página com formulário onde o usuário preenche:
- **Título** do anúncio
- **Imagem** do banner (upload para o bucket `advertisement-images`)
- **Link de destino** (URL para redirecionar ao clicar)
- **Duração**: 7 dias (padrão) por R$ 100,00
- Resumo do valor e botão "Pagar R$ 100,00 via PIX"

### 2. Página de pagamento (`/anunciar-promocao/pagamento`)
Reutiliza o mesmo padrão de `SellItemPayment.tsx` e `VerifiedPayment.tsx`:
- Chama a edge function `create-sell-payment` com `type: "promotion_ad"` nos dados
- Mostra QR Code PIX de R$ 100,00
- Verifica status automaticamente a cada 10 segundos

### 3. Edge function `create-sell-payment` — sem alteração necessária
A função já funciona genericamente. Passaremos `type: "promotion_ad"` dentro de `sellItemData` para o webhook identificar o tipo.

### 4. Webhook `misticpay-webhook` — novo bloco `promotion_ad`
Adicionar um novo `else if (paymentType === "promotion_ad")` que:
- Insere um novo registro em `advertisements` com `active = false` (aguardando aprovação admin)
- Envia notificação ao usuário: "Anúncio enviado para revisão!"
- Envia notificação ao admin (user_id fixo do admin ou via broadcast)

### 5. Painel Admin — indicador de pendentes
Na aba "Promoções" (`AdminAdvertisements.tsx`), adicionar:
- Badge de contagem de anúncios pendentes de aprovação (`active = false` e `user_id` não nulo)
- Coluna "Status" na tabela com botão de **Aprovar** (ativa o anúncio) / **Rejeitar** (deleta)

### 6. Entrada no menu / navegação
Adicionar link "Anunciar" ou botão "Divulgar Promoção" acessível ao usuário (pode ser em `/sell-items` ou num card na home).

## Fluxo Completo

```text
Usuário acessa /anunciar-promocao
    → Preenche título, imagem, link
    → Clica em "Pagar R$ 100,00"
        → Redireciona para /anunciar-promocao/pagamento
        → PIX gerado via create-sell-payment (type=promotion_ad)
        → Usuário paga
        → Webhook recebe confirmação
        → Cria registro em advertisements (active=false)
        → Notifica usuário: "em análise"
        → Notifica admin

Admin acessa /admin → aba Promoções
    → Vê anúncios pendentes destacados
    → Clica "Aprovar" → active = true → anúncio aparece no carrossel
    → Ou "Rejeitar" → deleta registro
```

## Detalhes Técnicos

### Arquivos a criar:
- `src/pages/CreatePromotionAd.tsx` — formulário de criação com upload de imagem e resumo de preço
- `src/pages/PromotionAdPayment.tsx` — página de pagamento PIX (clone adaptado de `VerifiedPayment.tsx`)

### Arquivos a editar:
- `supabase/functions/misticpay-webhook/index.ts` — adicionar bloco `promotion_ad`
- `src/components/admin/AdminAdvertisements.tsx` — coluna de status + botões aprovar/rejeitar + badge de pendentes
- `src/routes/index.tsx` — registrar as duas novas rotas (`/anunciar-promocao` e `/anunciar-promocao/pagamento`)

### Banco de dados:
- Nenhuma migração necessária. A tabela `advertisements` já tem todos os campos necessários (`title`, `image_url`, `redirect_url`, `active`, `user_id`, `weight`, `expires_at`)
- Anúncios criados por usuários chegam com `active = false` e precisam de aprovação admin
- O campo `expires_at` será preenchido com `now() + 7 dias` automaticamente pelo webhook

### Valor:
- R$ 100,00 fixo por 7 dias de exibição
- Expiração automática: o anúncio fica visível por 7 dias a partir da aprovação

### Política de exibição:
- A query atual em `RandomAdvertisement.tsx` já filtra por `active = true`, então anúncios pendentes não aparecem até o admin aprovar — sem precisar alterar nenhuma lógica de exibição
