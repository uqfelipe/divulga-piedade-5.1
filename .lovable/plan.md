

## Problema

O administrador (caratynga@gmail.com) nao consegue editar o anuncio de outro usuario porque existe uma **condicao de corrida** (race condition) na pagina `EditSellItem.tsx`.

### Causa raiz

1. O `useEffect` que carrega os dados do item roda assim que o `user` esta disponivel
2. Porem, o `useUserRole` ainda esta carregando os roles nesse momento (`isAdminOrMod = false`)
3. O `isAdminOrMod` **nao esta na lista de dependencias** do `useEffect`, entao quando os roles terminam de carregar, o efeito nao roda novamente
4. Resultado: o admin e redirecionado de volta com "Acesso negado" antes dos roles serem verificados

### Solucao

Modificar o `EditSellItem.tsx`:

1. Importar o `isLoading` do `useUserRole`
2. Aguardar o carregamento dos roles antes de verificar permissoes (nao rodar o efeito enquanto `isLoading` for `true`)
3. Adicionar `isAdminOrMod` e `isLoading` (do useUserRole) na lista de dependencias do `useEffect`

### Detalhes tecnicos

**Arquivo: `src/pages/EditSellItem.tsx`**

- Linha 62: Extrair `isLoading: isRoleLoading` do `useUserRole()`
- Linha 88: Adicionar guard `if (isRoleLoading) return;` no inicio do `loadItem`
- Linha 142: Adicionar `isAdminOrMod` e `isRoleLoading` nas dependencias do `useEffect`

Isso garante que a verificacao de permissao so acontece depois que os roles do usuario foram carregados do banco de dados.

