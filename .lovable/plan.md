

# Campo de WhatsApp por Anuncio

Permitir que o vendedor escolha o numero de WhatsApp para cada anuncio individualmente, em vez de usar apenas o do perfil.

---

## Como vai funcionar

1. Na tela de criar anuncio, aparece um campo de WhatsApp pre-preenchido com o numero do perfil
2. O vendedor pode alterar para outro numero se quiser
3. Esse numero e salvo junto com o anuncio no banco de dados
4. Quando alguem clica em "Chamar WhatsApp", usa o numero do anuncio (nao o do perfil)

---

## Alteracoes

### 1. Migracao de banco - Adicionar coluna `whatsapp` na tabela `sell_items`
- Nova coluna `whatsapp TEXT` nullable na tabela `sell_items`
- Armazena o numero de contato especifico daquele anuncio

### 2. Formulario `src/pages/CreateSellItem.tsx`
- Adicionar campo "WhatsApp para contato" no formulario (com mascara de telefone)
- Pre-preencher com o WhatsApp do perfil do usuario
- Incluir `whatsapp` no schema de validacao (usando o validador existente)
- Salvar o campo ao criar o anuncio (tanto na insercao direta quanto no fluxo de pagamento)

### 3. Pagina de edicao `src/pages/EditSellItem.tsx`
- Adicionar o mesmo campo de WhatsApp para que o vendedor possa alterar depois

### 4. Card `src/components/sellItems/SellItemCard.tsx`
- Usar `item.whatsapp` diretamente em vez de buscar do perfil
- Fallback: se `item.whatsapp` estiver vazio, usar o `seller_whatsapp` do perfil (compatibilidade com anuncios antigos)

### 5. Hook `src/hooks/useSellItems.tsx`
- Incluir o campo `whatsapp` no processamento dos itens

### 6. Hook `src/hooks/useSellItemsInfiniteScroll.tsx`
- Garantir que o campo `whatsapp` seja carregado junto com os itens

### 7. Tipo `src/types/sellItem.ts`
- Adicionar `whatsapp: string | null` na interface

---

## Detalhes Tecnicos

### Migracao SQL
```text
ALTER TABLE sell_items ADD COLUMN whatsapp TEXT;
```

### Campo no formulario
- Usa o `formatPhoneNumber` e `phoneSchema` ja existentes em `src/utils/phoneValidator.ts`
- Pre-preenchido com `profile.whatsapp`
- Label: "WhatsApp para contato"

### SellItemCard - Prioridade do WhatsApp
```text
1. item.whatsapp (numero especifico do anuncio)
2. seller_whatsapp do perfil (fallback para anuncios antigos)
```

