
# Corrigir Posicionamento do Modal de Detalhes do Banimento

## Problema

O modal "Detalhes do Banimento" em `src/components/admin/AdminUsers.tsx` está sendo renderizado fora do centro da tela (deslocado para baixo), como mostrado na imagem. Isso ocorre porque o `DialogContent` padrão usa `fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%]`, mas o contexto do painel admin pode ter um ancestral com `transform` ou `overflow` que interfere com o posicionamento `fixed`.

## Solução

Substituir o componente `Dialog` padrão do Radix UI por um modal customizado com posicionamento fixo explícito e garantido, seguindo o mesmo padrão já utilizado no projeto para modais administrativos (conforme memória `ui/admin/centered-modals`): `fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2`.

## O que será alterado

### `src/components/admin/AdminUsers.tsx`

Substituir o bloco do `<Dialog>` / `<DialogContent>` (linhas 330–380) por um modal renderizado diretamente com `AnimatePresence` e `motion.div` do framer-motion, ou por um `DialogContent` com a classe de posicionamento sobrescrita.

A forma mais simples e segura é passar uma `className` customizada ao `DialogContent` que sobrescreva o `top-[50%]` e garanta centralização vertical explícita:

```tsx
<DialogContent className="max-w-md fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
```

Porém, como o componente `DialogContent` em `src/components/ui/dialog.tsx` já aplica essas classes internamente via `cn()`, e o problema pode ser causado por um ancestral com `transform`, a solução mais robusta é **usar o portal diretamente** renderizando o modal como um elemento `fixed` com `z-[9999]` fora do fluxo do DOM do painel admin, sem depender do `DialogContent` padrão.

### Abordagem escolhida

Manter o `Dialog` do Radix (para garantir acessibilidade e fechar ao clicar fora), mas passar `className` ao `DialogContent` que force `top-1/2` e `-translate-y-1/2` com maior especificidade usando Tailwind:

```tsx
<DialogContent 
  className="max-w-md !fixed !left-1/2 !top-1/2 !-translate-x-1/2 !-translate-y-1/2 !translate-y-[-50%]"
>
```

Se isso não resolver (por conta de um ancestral com `transform`), alternativamente usaremos um portal manual com `createPortal` do React renderizando um `div` com `position: fixed` diretamente no `document.body`, que ignora qualquer ancestral com `transform`.

## Arquivo modificado

| Arquivo | Alteração |
|---|---|
| `src/components/admin/AdminUsers.tsx` | Sobrescrever o posicionamento do `DialogContent` do modal de banimento, garantindo centralização vertical e horizontal na viewport |

## Detalhes técnicos

- O `DialogPrimitive.Content` do Radix UI já usa `Portal` internamente, portanto o modal é renderizado fora da árvore DOM do componente pai
- O problema real é que as classes Tailwind `top-[50%]` e `translate-y-[-50%]` estão sendo aplicadas, mas a classe personalizada do `DialogContent` em `dialog.tsx` inclui `fixed left-[50%] top-[50%]` — se um ancestral tiver um `transform` CSS aplicado (comum em animações framer-motion), o `position: fixed` passa a ser relativo a esse ancestral em vez de à viewport
- A solução é adicionar `overflow: auto` no container ou garantir que nenhum ancestral do portal tenha `transform` ativo — mas como o portal já renderiza fora da árvore, o mais provável é que o próprio `DialogOverlay` ou alguma classe esteja com altura incorreta
- Vamos também testar adicionando `align` via flex na overlay para forçar o centramento via flexbox em vez de `translate`, que é mais robusto
