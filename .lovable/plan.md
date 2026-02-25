
## Filtrar anuncios por cidade do usuario

### Resumo
Mostrar apenas anuncios cujas cidades coincidam com as cidades do perfil do usuario. Se o anuncio tem `city: ["Piedade de Caratinga", "Caratinga"]` e o usuario so tem `["Pederneiras"]`, o anuncio nao aparece. Se tiver pelo menos uma cidade em comum, aparece. Usuarios nao logados ou sem cidade no perfil verao todos os anuncios (comportamento atual).

### Abordagem
Filtragem no lado do cliente apos buscar os dados, pois o Supabase nao suporta facilmente queries de intersecao em campos jsonb via SDK. O proprio dono do anuncio sempre vera seus proprios anuncios.

### Mudancas

**1. `src/hooks/useSellItems.tsx`** (pagina /sell-items)
- Buscar as cidades do perfil do usuario logado (`profiles.city`) no inicio
- Apos processar os itens, filtrar: manter apenas itens onde:
  - O item nao tem `city` definido (null/vazio) -- compatibilidade com anuncios antigos
  - OU pelo menos uma cidade do item coincide com uma cidade do perfil do usuario
  - OU o usuario e o dono do anuncio
  - OU o usuario nao esta logado (mostra tudo)
  - OU o usuario nao tem cidade no perfil (mostra tudo)

**2. `src/hooks/useSellItemsInfiniteScroll.tsx`** (home page)
- Mesma logica de filtragem aplicada apos processar cada pagina
- Buscar as cidades do perfil do usuario uma vez e passar para a funcao de fetch

### Logica de filtragem (compartilhada)

```text
function shouldShowItem(item, userCities, userId):
  - Se usuario nao logado -> mostrar
  - Se usuario sem cidade no perfil -> mostrar
  - Se item sem city -> mostrar (anuncio antigo)
  - Se usuario e dono do item -> mostrar
  - Se intersecao entre item.city e userCities > 0 -> mostrar
  - Senao -> ocultar
```

### Detalhes tecnicos
- Usar `parseCityFromDb()` de `src/utils/cityHelpers.ts` para normalizar os campos city
- No `useSellItems`, buscar o perfil com `get_my_sensitive_profile_data()` RPC que ja retorna `city`
- No `useSellItemsInfiniteScroll`, buscar cidade do usuario via `profiles` table (o usuario logado pode ler seu proprio perfil)
- Admins/moderadores verao todos os anuncios (sem filtro)
