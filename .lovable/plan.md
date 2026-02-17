
## Permitir que administradores editem todos os campos do anuncio

### Situacao atual
Apos a publicacao, qualquer usuario (incluindo admins) so pode alterar o preco e o WhatsApp. Os campos titulo, descricao, localizacao, tipo de anuncio e imagens ficam desabilitados (read-only).

### O que sera feito
Quando o usuario logado for admin ou moderador, todos os campos do formulario de edicao serao desbloqueados e editaveis. Usuarios comuns continuam com a restricao atual (apenas preco e WhatsApp).

### Alteracoes

**Arquivo: `src/pages/EditSellItem.tsx`**

1. **Expandir o schema de validacao**: Adicionar campos `title`, `description`, `location` e `itemType` ao schema do formulario, tornando-os condicionalmente obrigatorios para admins.

2. **Registrar os campos no formulario**: Em vez de usar estados locais separados (`itemTitle`, `itemDescription`, `itemLocation`), registrar esses campos no `react-hook-form` para que admins possam edita-los.

3. **Renderizacao condicional dos campos**: 
   - Se `isAdminOrMod` for `true`: mostrar titulo, descricao, localizacao e tipo de anuncio como `FormField` editaveis (sem `disabled` e sem `opacity-60`).
   - Se `isAdminOrMod` for `false`: manter o comportamento atual (campos desabilitados com opacidade reduzida).

4. **Atualizar o `onSubmit`**: Quando admin, incluir `title`, `description`, `location` e `item_type` no objeto enviado ao `updateItem`.

5. **Atualizar o banner informativo**: Mostrar mensagem diferente para admins, como "Como administrador, voce pode alterar todas as informacoes do anuncio."

### Detalhes tecnicos

O schema sera ajustado para:

```text
editSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  price: z.coerce.number().min(0).optional(),
  whatsapp: phoneSchemaRequired,
  itemType: z.enum(["sell", "trade", "donate"]).optional(),
})
```

No `onSubmit`, a logica sera:

```text
const updatedData = {
  price: ...,
  whatsapp: ...,
  ...(isAdminOrMod && {
    title: data.title,
    description: data.description,
    location: data.location,
    item_type: data.itemType,
  }),
};
```

Cada campo no JSX tera a condicao `isAdminOrMod` para alternar entre editavel e read-only. As politicas RLS ja permitem que admins/moderadores atualizem qualquer sell_item, entao nenhuma alteracao no banco e necessaria.
