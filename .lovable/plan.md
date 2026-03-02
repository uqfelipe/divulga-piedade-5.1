
## Persistencia do carrinho com localStorage (separado por loja)

### Estrutura de dados no localStorage

Chave: `divulga-carts`
Valor: objeto JSON onde cada chave e o `businessId` e o valor e o array de `CartItem[]`.

```text
{
  "12": [{ id: "abc", name: "Produto X", price: 10, quantity: 2, businessId: 12, ... }],
  "45": [{ id: "def", name: "Produto Y", price: 25, quantity: 1, businessId: 45, ... }]
}
```

### Mudancas

**`src/contexts/CartContext.tsx`**

1. Criar funcoes auxiliares para ler/salvar no localStorage:
   - `loadCartsFromStorage(): Record<string, CartItem[]>` - le e faz parse do JSON
   - `saveCartsToStorage(carts: Record<string, CartItem[]>)` - salva no localStorage

2. Alterar o estado `items` para ser um `Record<number, CartItem[]>` (mapa de businessId para itens), inicializado a partir do localStorage.

3. Adicionar um estado `activeBusinessId: number | null` para saber de qual loja estamos vendo o carrinho.

4. Adicionar funcao `setActiveBusinessId(id: number)` no contexto para que as paginas BusinessProfile e ProductDetail informem qual loja esta ativa.

5. Atualizar todas as funcoes (`addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`, `getTotal`, `getItemsCount`) para operar apenas nos itens da loja ativa (usando `activeBusinessId`).

6. Adicionar `useEffect` para sincronizar o estado com localStorage sempre que os carrinhos mudarem.

7. Atualizar a interface `CartContextType` para incluir `setActiveBusinessId`.

**`src/pages/BusinessProfile.tsx`**
- Chamar `setActiveBusinessId(business.business_id)` quando o negocio carregar.

**`src/pages/ProductDetail.tsx`**
- Chamar `setActiveBusinessId(businessId)` quando o produto carregar (o produto ja tem `businessId`).

**`src/utils/cleanLogout.ts`**
- Adicionar `divulga-carts` a lista de chaves que sao removidas no logout.

### Comportamento esperado
- Adicionar produtos na loja A, navegar para loja B: carrinho da loja B esta vazio, carrinho da loja A permanece salvo
- Recarregar a pagina: itens do carrinho persistem
- Fazer logout: todos os carrinhos sao limpos
