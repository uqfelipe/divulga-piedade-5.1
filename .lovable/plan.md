

# Botao voltar para pagina inicial

## Resumo
O botao de voltar no header da pagina `/gerenciar-loja` vai direcionar para a pagina inicial (`/`) em vez de usar `navigate(-1)`.

## Alteracao

### `src/pages/ManageStore.tsx`
Nos 3 locais onde o `Header` e renderizado (loading, sem loja, e com loja), adicionar a prop `backTo="/"`:

```tsx
<Header title="..." showBackButton centerTitle backTo="/" />
```

O componente `Header` ja suporta essa prop nativamente -- quando `backTo` esta definido, ele navega para essa rota em vez de voltar no historico.
