
## Adicionar CityMultiSelect nos anuncios (sell_items)

### Resumo
Permitir que o usuario selecione em quais cidades o anuncio deve aparecer, usando o componente `CityMultiSelect` ja existente. A coluna `city` sera adicionada na tabela `sell_items` como `jsonb` (mesmo padrao da tabela `profiles`).

### Mudancas no banco de dados

**Migracao SQL**: Adicionar coluna `city` (jsonb) na tabela `sell_items`
```text
ALTER TABLE sell_items ADD COLUMN city jsonb;
```

### Mudancas no codigo

**1. `src/pages/CreateSellItem.tsx`**
- Importar `CityMultiSelect`
- Adicionar estado `selectedCities` (inicializado com dados do perfil do usuario ou do `editingData`)
- Inserir o componente `CityMultiSelect` no formulario, entre o campo "Localizacao" e o campo "WhatsApp"
- Incluir `city: selectedCities` no objeto `sellItemData` enviado para publicacao/pagamento
- Incluir `city: selectedCities` no insert direto (usuarios verificados/admins)
- Validar que pelo menos uma cidade foi selecionada antes de submeter

**2. `src/hooks/useSellItems.tsx`**
- Adicionar `city` a interface `SellItem`
- Incluir `city` no `createSellItem` quando fizer o insert

**3. `src/types/sellItem.ts`**
- Adicionar campo `city: string[] | null` ao tipo

**4. `src/pages/SellItemPayment.tsx`**
- Garantir que `city` e passado no `sellItemData` ao criar o item apos pagamento confirmado

**5. `supabase/functions/misticpay-webhook/index.ts`**
- Incluir `city` ao inserir o `sell_item` apos confirmacao do pagamento via webhook

### Fluxo

```text
Usuario cria anuncio
  -> Seleciona cidades no CityMultiSelect
  -> Dados incluem city: ["Piedade de Caratinga", "Caratinga"]
  -> Se verificado: insert direto com city
  -> Se nao verificado: city vai no sell_item_data do pagamento
     -> Webhook confirma -> insert com city
```

### Observacoes
- O campo `city` sera opcional (nullable) para compatibilidade com anuncios existentes
- Inicializacao padrao: usar as cidades do perfil do usuario como valor inicial
- A filtragem por cidade no feed podera ser implementada futuramente como uma melhoria separada
