

## Adicionar Select de categoria e CityMultiSelect na aba Info do gerenciamento da loja

### O que sera feito
Na aba "Info" de `/gerenciar-loja` (componente `ManageStoreInfo`), duas mudancas serao feitas na secao "Informacoes Basicas":

1. **Categoria**: Trocar o campo `Input` de texto livre por um `Select` dropdown com as mesmas opcoes usadas no formulario de criacao (Alimentacao, Beleza e Estetica, Comercio, etc.)
2. **Cidade (CityMultiSelect)**: Adicionar o componente `CityMultiSelect` logo abaixo da categoria, permitindo selecionar as cidades de atuacao do comercio. Os dados serao salvos na coluna `city` (jsonb) da tabela `business_profiles`.

### Mudancas tecnicas

**1. `src/components/manage-store/ManageStoreInfo.tsx`**
- Importar `CityMultiSelect` de `@/components/auth/CityMultiSelect`
- Adicionar constante `CATEGORIES` (mesma lista do CreateStoreForm)
- Adicionar estado `selectedCities` (array de strings)
- No `useEffect`, inicializar `selectedCities` a partir de `business.city` (jsonb array)
- Trocar o campo de categoria de `Input` para `Select` com as opcoes de `CATEGORIES`
- Inserir `CityMultiSelect` abaixo do Select de categoria
- No `handleSubmit`, incluir `city: selectedCities` nos dados enviados para salvar

**2. `src/hooks/useManageStore.ts`**
- Adicionar `city` ao tipo `StoreBusiness` para que o TypeScript reconheca o campo

### Fluxo de dados

```text
business.city (jsonb array do banco)
  -> useEffect -> setSelectedCities([...])
  -> CityMultiSelect (UI)
  -> handleSubmit -> onSave({ ...form, city: selectedCities, ... })
  -> updateStoreInfo -> supabase.update({ city: selectedCities })
```

### Validacao
- O CityMultiSelect exigira pelo menos uma cidade selecionada (mesmo padrao do perfil e criacao)
- O botao "Salvar Informacoes" ficara desabilitado se nenhuma cidade estiver selecionada
