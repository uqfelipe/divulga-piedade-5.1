
# Substituir modal de produto por pagina dedicada

## Resumo
Trocar o dialog/modal de adicionar/editar produto por uma pagina completa em `/gerenciar-loja/produto` (novo) e `/gerenciar-loja/produto/:id` (editar), com melhor experiencia mobile.

## Alteracoes

### 1. Criar `src/pages/ManageStoreProduct.tsx` (novo)
- Pagina dedicada com Header e botao voltar
- Reutiliza toda a logica do formulario atual do `ProductFormDialog` (campos: nome, preco, preco original, descricao, categoria, imagens, estoque, promocao)
- Recebe o `id` do produto via URL params (se editar) ou nenhum param (se novo)
- Usa o hook `useManageStore` para buscar a loja e salvar o produto
- Apos salvar com sucesso, navega de volta para `/gerenciar-loja`

### 2. Modificar `src/components/manage-store/ManageStoreProducts.tsx`
- Remover estado do dialog (`dialogOpen`, `editingProduct`)
- Botao "Adicionar" agora navega para `/gerenciar-loja/produto`
- Botao "Editar" agora navega para `/gerenciar-loja/produto/:id`
- Remover o componente `ProductFormDialog` da renderizacao

### 3. Modificar `src/routes/index.tsx`
- Adicionar rota protegida `/gerenciar-loja/produto` para novo produto
- Adicionar rota protegida `/gerenciar-loja/produto/:id` para editar produto

### 4. `src/components/manage-store/ProductFormDialog.tsx`
- Pode ser removido ou mantido sem uso (sera substituido pela pagina)

## Detalhes tecnicos
- A pagina de produto usa `useManageStore()` para acessar `business.products`, encontrar o produto pelo `id` da URL, e chamar `addProduct` ou `updateProduct`
- Upload de imagens continua usando `uploadProductImage` do hook
- Navegacao usa `useNavigate` do react-router-dom
- Layout segue o padrao das outras paginas: Header com titulo e botao voltar, formulario centralizado com `max-w-2xl`
