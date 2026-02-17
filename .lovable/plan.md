
## Tornar WhatsApp obrigatorio para anunciar

### Problema
O campo "WhatsApp para contato" no formulario de criacao de anuncio aceita valor vazio. O `phoneSchema` atual permite strings vazias.

### Solucao

Criar um schema de telefone obrigatorio e usar nos formularios de anuncio.

### Arquivos a modificar

**1. `src/utils/phoneValidator.ts`** - Exportar um novo schema `phoneSchemaRequired` que nao permite valor vazio:

```text
export const phoneSchemaRequired = z.string().superRefine((val, ctx) => {
  if (!val || val.trim() === '') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'WhatsApp e obrigatorio',
    });
    return;
  }
  // ... mesmas validacoes do phoneSchema (DDD, comprimento, formato)
});
```

**2. `src/pages/CreateSellItem.tsx`** - Trocar `phoneSchema` por `phoneSchemaRequired` no `formSchema` (linha 56).

**3. `src/pages/EditSellItem.tsx`** - Trocar `phoneSchema` por `phoneSchemaRequired` no `editSchema` (linha 42).

Isso fara com que o formulario exiba a mensagem "WhatsApp e obrigatorio" e bloqueie o envio se o campo estiver vazio.
