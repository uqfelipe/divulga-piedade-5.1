

# Filtrar Usuarios por Cidade

## Objetivo
Aplicar o mesmo filtro por cidade que ja existe para comercios, motoristas e anuncios na secao de usuarios. Usuarios de "Pederneiras" so verao outros usuarios de "Pederneiras".

## Situacao Atual
- `profiles_public` view ja expoe a coluna `city` (jsonb).
- `useProfiles` (home) e `useUsersInfiniteScroll` (pagina /users) buscam da view `profiles_public` mas nao filtram por cidade.
- Os utilitarios `shouldShowByCity` e `useUserCityContext` ja existem e estao prontos para uso.

## Alteracoes

### 1. Home - UsersSection (`src/components/home/UsersSection.tsx`)
- Importar `useUserCityContext` e `shouldShowByCity`.
- Apos buscar os perfis via `useProfiles`, filtrar com `shouldShowByCity(profile.city, ...)`.
- Atualizar a contagem `totalUsers` para refletir os perfis filtrados.

### 2. Pagina /users - useUsersInfiniteScroll (`src/hooks/useUsersInfiniteScroll.tsx`)
- Importar `useUserCityContext` e `shouldShowByCity`.
- Apos cada fetch de pagina, filtrar os resultados por cidade antes de adicionar ao estado.
- Garantir que o filtro se aplica tanto no carregamento inicial quanto no "load more".

### 3. useProfiles (`src/hooks/useProfiles.tsx`)
- Nenhuma alteracao necessaria aqui pois o filtro sera aplicado no componente `UsersSection` que ja consome esse hook.

## Arquivos Modificados
1. `src/components/home/UsersSection.tsx` - adicionar filtro por cidade
2. `src/hooks/useUsersInfiniteScroll.tsx` - adicionar filtro por cidade

