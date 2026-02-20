
# Corrigir Título e Descrição Saindo do Container no SellItemCard

## Diagnóstico

No arquivo `src/components/sellItems/SellItemCard.tsx`, linhas 406–413:

```tsx
<div className="flex justify-between items-start mb-2">
  <h3 className="text-lg font-semibold">{item.title}</h3>
  <Badge className={`${itemTypeColors[item.item_type]} text-white whitespace-nowrap`}>
    {itemTypeLabels[item.item_type]}
  </Badge>
</div>

<p className="text-muted-foreground mb-2 line-clamp-3">{item.description}</p>
```

**Problemas identificados:**

1. **Título (`h3`)** — sem `min-w-0` nem `truncate`/`line-clamp`. Quando o texto é uma string sem espaços (ex: "ssssssssssssss..."), o elemento cresce além da largura disponível, empurrando o badge.
2. **Descrição (`p`)** — já tem `line-clamp-3`, mas sem `break-words` a descrição com texto contínuo também transborda horizontalmente.

## Solução

### Arquivo: `src/components/sellItems/SellItemCard.tsx` — linhas 406–413

**Mudanças:**

- **Container do título**: adicionar `gap-2` para espaçamento consistente entre título e badge.
- **Título `h3`**: adicionar `min-w-0 flex-1 break-words line-clamp-2` — `min-w-0` e `flex-1` garantem que o título não cresça além do espaço disponível; `line-clamp-2` limita a 2 linhas (seguindo o padrão já estabelecido no projeto para cards de listagem); `break-words` quebra strings longas sem espaço.
- **Badge**: já tem `whitespace-nowrap`, então ele vai sempre ocupar seu tamanho fixo no lado direito.
- **Descrição `p`**: adicionar `break-words` para garantir quebra de strings longas sem espaço, mantendo o `line-clamp-3` já existente.

### Resultado visual esperado:

```
┌─────────────────────────────────┐
│ sssssssss...     [À Venda]      │
│ ssssssssss... (linha 2)         │  ← max 2 linhas, quebra normal
├─────────────────────────────────┤
│ ssssssssssssssssssssssssssss... │  ← max 3 linhas, quebra
│ ssssssssssssssss...             │
│ R$ 33,00                        │
└─────────────────────────────────┘
```

## Arquivo Modificado

| Arquivo | Linhas | Mudança |
|---|---|---|
| `src/components/sellItems/SellItemCard.tsx` | 406–413 | Adicionar `min-w-0 flex-1 break-words line-clamp-2` no `h3`; `gap-2` no container; `break-words` na descrição |

Zero mudanças em outros arquivos ou lógica de negócio.
