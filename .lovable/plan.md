
# Verificado R$ 69,90 + Publicacao Gratuita

## Resumo

Duas alteracoes principais:
1. Alterar o preco do selo verificado de R$ 9,90 para **R$ 69,90**
2. Usuarios verificados podem publicar anuncios **sem pagar a taxa** (publicacao direta, sem passar pela tela de pagamento PIX)

---

## Alteracoes

### 1. Edge Function `create-verified-payment` - Alterar preco
- Mudar `VERIFIED_BADGE_PRICE` de `9.90` para `69.90`

### 2. Pagina `VerifiedPayment.tsx` - Atualizar valor exibido
- Alterar o texto "R$ 9,90" para "R$ 69,90"
- Adicionar um beneficio na lista: "Publique anuncios sem pagar taxa"

### 3. Pagina `CreateSellItem.tsx` - Publicacao direta para verificados
- No `onSubmit`, verificar `profile?.is_verified`
- Se verificado: criar o anuncio diretamente no banco (via `supabase.from('sell_items').insert(...)`) e redirecionar para `/sell-items` com toast de sucesso
- Se nao verificado: manter o fluxo atual (redirecionar para pagamento PIX)
- Atualizar a mensagem de status para verificados: "Publique sem taxa de publicacao"

### 4. Pagina `ProfileHeader.tsx` - Nenhuma alteracao necessaria
- O botao "Obter Verificado" ja esta implementado

---

## Detalhes Tecnicos

### CreateSellItem.tsx - Fluxo condicional no onSubmit

```text
onSubmit:
  1. Upload das imagens (igual para todos)
  2. Montar sellItemData (igual para todos)
  3. SE profile.is_verified:
     -> Inserir diretamente em sell_items (usando supabase client)
     -> Toast de sucesso
     -> Navegar para /sell-items
  4. SE NAO verificado:
     -> Navegar para /sell-item-payment (fluxo atual)
```

### Mensagens na UI do CreateSellItem

Para verificados com imagens suficientes:
- "Voce e verificado! Publique sem taxa de publicacao."

Para nao verificados:
- Manter mensagem atual sobre taxa
