
# Mover modal de instalação PWA para a página inicial

## Mudança
Remover o `<InstallPrompt />` do `App.tsx` (onde aparece globalmente em todas as páginas) e colocá-lo dentro do `Index.tsx` (página inicial), para que o modal só apareça na home.

## Arquivos a modificar

### 1. `src/App.tsx`
- Remover o import de `InstallPrompt`
- Remover o componente `<InstallPrompt />` de dentro do JSX (linha ~120)

### 2. `src/pages/Index.tsx`
- Adicionar import do `InstallPrompt`
- Renderizar `<InstallPrompt />` dentro do JSX da página, antes do `<ScrollToTop />`

## Resultado
O modal de instalação do PWA aparecerá apenas quando o usuário estiver na página inicial, em vez de em todas as páginas do aplicativo.
