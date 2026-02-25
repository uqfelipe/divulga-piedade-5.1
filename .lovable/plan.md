
## Alterar label "Cidade" para "Mostrar Publicacao em" no formulario de criacao de anuncio

### Problema
O label do `CityMultiSelect` exibe "Cidade" em todos os lugares, mas no contexto de criacao de anuncio faz mais sentido exibir "Mostrar Publicacao em".

### Solucao
Adicionar uma prop opcional `label` ao componente `CityMultiSelect`. Quando nao fornecida, mantem o texto padrao "Cidade". No formulario de criacao de anuncio, passar `label="Mostrar Publicacao em"`.

### Mudancas

**1. `src/components/auth/CityMultiSelect.tsx`**
- Adicionar prop opcional `label?: string` na interface `CityMultiSelectProps`
- Usar `label || "Cidade"` no texto do `<Label>`

**2. `src/pages/CreateSellItem.tsx`**
- Passar `label="Mostrar Publicacao em"` ao componente `CityMultiSelect`

Nenhum outro arquivo sera alterado. Os demais usos do componente continuarao exibindo "Cidade" como antes.
