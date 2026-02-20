
# Corrigir Posicionamento de Todos os Modais do Perfil e Loja

## Problema

O mesmo problema identificado no painel admin ocorre nos modais do perfil do usuário: o `DialogContent` padrão usa `translate-x-[-50%] translate-y-[-50%]` para centralizar, mas quando um ancestral no DOM tem `position: relative`, `overflow: hidden`, ou `transform` ativo (muito comum com framer-motion), o `position: fixed` passa a ser relativo a esse ancestral, deslocando o modal para baixo e para a direita — exatamente como mostrado na imagem.

## Solução Global

A abordagem mais robusta é atualizar o próprio componente `DialogContent` em `src/components/ui/dialog.tsx` para usar `flex items-center justify-center` na overlay e posicionamento via flexbox no conteúdo, em vez de depender de `translate`. Isso resolve **todos os modais do projeto de uma vez**, sem precisar corrigir arquivo por arquivo.

Alternativamente (abordagem conservadora), podemos adicionar `className` de centralização em cada `DialogContent` individualmente — seguindo o padrão já aplicado nos modais admin.

## Abordagem Escolhida: Corrigir na raiz — `dialog.tsx`

Modificar o `DialogOverlay` para usar `flex` e `items-center justify-center`, e o `DialogContent` para remover o `translate` e usar posicionamento relativo dentro do flex overlay. Isso é o padrão correto do Radix UI e resolve todos os modais sem tocar em cada arquivo individual.

### `src/components/ui/dialog.tsx`

**DialogOverlay** — adicionar `flex items-center justify-center`:
```tsx
<DialogPrimitive.Overlay
  className={cn(
    "fixed inset-0 z-50 bg-black/80 flex items-center justify-center ...",
    className
  )}
/>
```

**DialogContent** — remover `left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%]`, trocar por posicionamento simples `relative`:
```tsx
<DialogPrimitive.Content
  className={cn(
    "relative z-50 grid w-[calc(100%-2rem)] max-w-sm sm:max-w-lg gap-4 border bg-background p-4 sm:p-6 shadow-lg ...",
    className
  )}
/>
```

## Arquivos a Modificar

| Arquivo | Alteração |
|---|---|
| `src/components/ui/dialog.tsx` | Mudar overlay para flex centering; remover translate do content |

## Arquivos Beneficiados (sem precisar alterar)

Todos os seguintes arquivos serão corrigidos automaticamente:

- `src/components/profile/CoverUploadDialog.tsx` ✓
- `src/components/profile/AvatarUploadDialog.tsx` ✓
- `src/components/profile/PasswordChangeDialog.tsx` ✓
- `src/components/profile/EditProfileDialog.tsx` ✓
- `src/components/manage-store/ProductFormDialog.tsx` ✓
- `src/components/businesses/BusinessImageUploadDialog.tsx` ✓
- `src/components/businesses/ProductDetailsModal.tsx` ✓
- Qualquer outro modal que use `DialogContent`

## Detalhe Técnico

O Radix UI's `DialogPortal` já renderiza o conteúdo diretamente no `document.body`, então o portal não é afetado por ancestrais com `transform`. O problema é apenas no método de centralização via `translate`. Ao usar flexbox na overlay (`fixed inset-0 flex items-center justify-center`), o conteúdo fica centralizado independente de qualquer contexto CSS externo — esta é a técnica mais confiável e é a recomendada pela documentação do Radix UI.
