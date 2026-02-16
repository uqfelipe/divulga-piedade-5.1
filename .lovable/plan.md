

# Contatos com estilo expansivel (Collapsible)

## Resumo
Redesenhar a secao de contatos para usar cards expansiveis estilo lista de contatos do celular. O usuario ve apenas o nome e icone do contato, e ao tocar expande para revelar o numero, descricao e botoes de acao (Ligar/WhatsApp). Usa o componente `Collapsible` do Radix ja instalado no projeto.

## Visual

Fechado:
```text
+------------------------------------------+
| [icon]  Nome do Contato            [v]   |
+------------------------------------------+
```

Aberto:
```text
+------------------------------------------+
| [icon]  Nome do Contato            [^]   |
|------------------------------------------|
|  Descricao do contato aqui               |
|  (11) 99999-9999                         |
|  [  Ligar  ]  [  WhatsApp  ]            |
+------------------------------------------+
```

## Alteracoes tecnicas

### `src/pages/Essencial.tsx`

1. Adicionar import do `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` de `@/components/ui/collapsible`
2. Adicionar import do icone `ChevronDown` do lucide-react
3. Substituir os cards de contato (linhas 336-361) por cards com `Collapsible`:
   - O `CollapsibleTrigger` mostra icone do contato + nome + seta chevron
   - O `CollapsibleContent` revela descricao, numero de telefone e botoes de Ligar/WhatsApp
   - A seta gira 180 graus ao expandir usando `data-[state=open]:rotate-180` com transicao suave
4. Manter os headers de categoria como estao (separadores visuais)
5. Remover o numero de telefone e botoes que ficavam visiveis sem expandir

