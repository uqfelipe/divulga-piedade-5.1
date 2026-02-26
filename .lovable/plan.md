
## Corrigir carrinho sumindo ao abrir produto

### Problema
A pagina `ProductDetail.tsx` envolve seu conteudo com um `<CartProvider>` proprio (linha 496-501), criando um contexto de carrinho isolado. Isso significa que:
- Itens adicionados na pagina da loja (BusinessProfile) ficam no CartProvider global (App.tsx)
- Ao navegar para ProductDetail, um novo CartProvider vazio e criado
- Ao voltar para a loja, o CartProvider global ainda tem os itens, mas os adicionados no ProductDetail se perdem

### Solucao
Remover o `CartProvider` local do `ProductDetail.tsx` e usar diretamente o global que ja existe no `App.tsx`.

### Mudancas

**`src/pages/ProductDetail.tsx`**
- Remover o wrapper `CartProvider` do componente exportado (linhas 496-504)
- Exportar diretamente o `ProductDetailContent` como default
- Remover a importacao de `CartProvider` (manter apenas `Product` e `useCart`)
