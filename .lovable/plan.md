
## Corrigir carrinho sumindo ao navegar entre paginas

### Problema
O `BusinessProfile.tsx` tem seu proprio `<CartProvider>` local (linha 84). Ja o `ProductDetail.tsx` agora usa o `CartProvider` global do `App.tsx`. Quando voce navega da loja para o detalhe do produto, cada pagina usa um contexto de carrinho diferente -- por isso os itens "somem" ao ir e voltar.

### Solucao
Remover o `CartProvider` local do `BusinessProfile.tsx`, assim como ja foi feito no `ProductDetail.tsx`. Ambas as paginas passarao a usar o `CartProvider` global que ja existe no `App.tsx`.

### Mudancas

**`src/pages/BusinessProfile.tsx`**
- Remover a importacao de `CartProvider` (linha 10)
- Remover o wrapper `<CartProvider>` e `</CartProvider>` (linhas 84 e 122)
- Manter todo o conteudo interno inalterado (BusinessCartWrapper, CartDrawer, FloatingCartButton, etc.)

Resultado: o carrinho sera compartilhado entre a pagina da loja e a pagina do produto, mantendo os itens ao navegar.
