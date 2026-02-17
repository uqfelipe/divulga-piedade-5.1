

# Restringir Edicao de Anuncio - Apenas Preco e WhatsApp

## Resumo

Simplificar a pagina de edicao de anuncios para que, apos a publicacao, o usuario so consiga alterar o **preco** e o **WhatsApp para contato**. Todos os outros campos (titulo, descricao, localizacao, tipo de anuncio, imagens) ficam bloqueados/somente leitura.

---

## Alteracoes

### Arquivo: `src/pages/EditSellItem.tsx`

1. **Desabilitar campos que nao podem ser editados**:
   - Tipo de anuncio (RadioGroup): desabilitado com `disabled`
   - Titulo: campo com `disabled` e estilo visual de somente leitura
   - Localizacao: campo com `disabled`
   - Descricao: campo com `disabled`
   - Imagens: remover os botoes de adicionar/remover imagens, mostrar apenas as imagens existentes sem interacao

2. **Manter editaveis apenas**:
   - Campo de Preco (R$) - continua funcionando normalmente
   - Campo de WhatsApp para contato - continua funcionando normalmente

3. **Simplificar o `onSubmit`**:
   - Enviar apenas `price` e `whatsapp` no update, sem tocar nos outros campos
   - Remover logica de upload de novas imagens e remocao de imagens existentes

4. **Adicionar aviso visual**:
   - Um texto informativo no topo do formulario: "Apenas o preco e o WhatsApp podem ser alterados apos a publicacao."

5. **Simplificar o schema de validacao**:
   - Criar um schema reduzido apenas para preco e whatsapp, ja que os outros campos nao serao enviados

---

## Detalhes Tecnicos

### Schema simplificado

```text
editSchema = {
  price: number (opcional, obrigatorio se tipo != donate),
  whatsapp: phoneSchema
}
```

### onSubmit simplificado

```text
onSubmit:
  1. Montar updatedData com apenas { price, whatsapp }
  2. Chamar updateItem(id, updatedData)
  3. Navegar para /sell-items
```

### Campos desabilitados - estilo visual

- Adicionar `disabled` nos inputs
- Aplicar classe `opacity-60` nos campos bloqueados para deixar claro que nao sao editaveis
- Imagens exibidas sem botao de remover e sem area de upload

