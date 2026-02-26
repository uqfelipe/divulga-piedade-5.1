
# Plano: Filtrar Comercios, Motoristas e Anuncios por Cidade do Usuario

## Objetivo
Quando um usuario tiver cidade(s) definida(s) no perfil (ex: "Pederneira"), ele vera apenas comercios, motoristas e anuncios dessa cidade. Usuarios sem cidade, nao logados, ou admins/moderadores continuam vendo tudo.

## Situacao Atual
- **Anuncios (sell_items)**: Ja tem filtro por cidade funcionando via `shouldShowSellItem` e `useSellItemsInfiniteScroll`.
- **Comercios**: Nao tem filtro por cidade. A view `business_profiles_public` nao expoe a coluna `city`.
- **Motoristas**: Nao tem filtro por cidade. A view `drivers_public` ja expoe a coluna `city`.

## Alteracoes Necessarias

### 1. Banco de Dados - Adicionar `city` na view de comercios
- Recriar a view `business_profiles_public` incluindo a coluna `city` (jsonb) que ja existe na tabela `business_profiles`.

### 2. Criar utilitario de filtro por cidade reutilizavel
- Criar um helper generico `shouldShowByCity` em `src/utils/cityFilter.ts` que receba as cidades do item e do usuario, e retorne se deve exibir ou nao. Isso reaproveita a mesma logica que ja existe para sell items.

### 3. Criar hook compartilhado para contexto de cidade do usuario
- Criar `src/hooks/useUserCityContext.ts` que busca as cidades e role do usuario logado (reutilizando a logica que ja existe em `useSellItemsInfiniteScroll`). Esse hook sera usado em todos os locais que precisam filtrar.

### 4. Filtrar Comercios por cidade
- **Home (`BusinessSection.tsx`)**: Apos buscar os comercios, filtrar usando `shouldShowByCity` comparando `business.city` com as cidades do usuario.
- **Pagina `/businesses` (`AllBusinesses.tsx`)**: Mesmo filtro aplicado apos o fetch.
- **`useHomeData.tsx`**: Aplicar filtro tambem aqui.

### 5. Filtrar Motoristas por cidade
- **Home (`DriversSection.tsx`)**: Apos buscar os motoristas, filtrar usando `shouldShowByCity` comparando `driver.city` com as cidades do usuario.
- **Pagina `/drivers` (`AllDrivers.tsx`)**: Mesmo filtro aplicado apos o fetch.

### 6. Atualizar `useSellItemsInfiniteScroll` para usar o hook compartilhado
- Substituir a busca de contexto de cidade inline pelo novo hook `useUserCityContext`.

## Detalhes Tecnicos

### Migration SQL
```sql
CREATE OR REPLACE VIEW business_profiles_public AS
SELECT business_id, user_id, name, slug, avatar_url, cover_image, category, description,
       phone, whatsapp, website, instagram, facebook, fotos,
       address_street, address_number, address_neighborhood, address_city, address_state, address_zip,
       opening_hours, delivery, takeout, accepts_card, accepts_pix, is_open,
       products, ratings, oculto, city, created_at
FROM business_profiles
WHERE (oculto IS NULL OR oculto = false)
  AND (data_expirar IS NULL OR data_expirar >= CURRENT_TIMESTAMP)
  AND aprovado = true;
```

### Hook `useUserCityContext`
- Busca `get_my_sensitive_profile_data` para obter `city`
- Busca `user_roles` para verificar admin/moderador
- Retorna `{ userCities, userId, isAdminOrMod }`
- `staleTime: 5min`

### Funcao `shouldShowByCity`
```text
- Sem usuario logado -> mostra tudo
- Admin/moderador -> mostra tudo
- Usuario sem cidade -> mostra tudo
- Item sem cidade -> mostra (compatibilidade)
- Intersecao de cidades -> mostra se pelo menos uma em comum
```

### Arquivos modificados
1. Nova migration SQL (view + city)
2. `src/utils/cityFilter.ts` (novo - helper generico)
3. `src/hooks/useUserCityContext.ts` (novo - hook compartilhado)
4. `src/components/home/BusinessSection.tsx` (adicionar filtro)
5. `src/components/home/DriversSection.tsx` (adicionar filtro)
6. `src/pages/AllBusinesses.tsx` (adicionar filtro)
7. `src/pages/AllDrivers.tsx` (adicionar filtro)
8. `src/hooks/useSellItemsInfiniteScroll.tsx` (refatorar para usar hook compartilhado)
9. `src/integrations/supabase/types.ts` (atualizar tipos da view)
