
# Adicionar Filtro de Cidade nas Noticias

## Objetivo
Permitir que jornalistas selecionem as cidades onde a reportagem sera exibida, usando o mesmo sistema de visibilidade por cidade ja existente em anuncios (sell items).

## Alteracoes

### 1. Banco de Dados - Adicionar coluna `city` na tabela `news`
- Criar migracao SQL adicionando coluna `city jsonb` na tabela `news` (mesmo formato das outras tabelas)

### 2. Formulario de Criacao (`src/pages/CreateNews.tsx`)
- Importar e adicionar o componente `CityMultiSelect` no formulario
- Pre-preencher com as cidades do perfil do jornalista (via `useProfileData` + `get_my_sensitive_profile_data`)
- Incluir as cidades selecionadas no payload enviado ao `createNews`
- Tornar a selecao obrigatoria (pelo menos 1 cidade)

### 3. Formulario de Edicao (`src/pages/EditNews.tsx`)
- Adicionar `CityMultiSelect` com as cidades ja salvas na noticia
- Incluir as cidades no payload do `updateNews`

### 4. Hook `useNews` (`src/hooks/useNews.tsx`)
- Aceitar campo `city` no `createNews` e `updateNews` mutations
- Salvar `city` como jsonb na tabela `news`

### 5. Filtro na listagem (`src/pages/News.tsx`)
- Importar `useUserCityContext` e `shouldShowByCity`
- Filtrar as noticias exibidas usando a mesma logica de visibilidade por cidade ja usada nos anuncios

### 6. Filtro na Home (`src/components/home/NewsSection.tsx`)
- Aplicar o mesmo filtro de cidade para consistencia na secao de noticias da home

## Detalhes Tecnicos

### Migracao SQL
```sql
ALTER TABLE news ADD COLUMN city jsonb;
```

### Fluxo de dados
- Jornalista seleciona cidades no `CityMultiSelect` ao criar/editar noticia
- Cidades sao salvas como array jsonb: `["Caratinga", "Piedade de Caratinga"]`
- Na listagem, `shouldShowByCity` filtra com base nas cidades do usuario logado
- Noticias sem cidade (antigas) continuam visiveis para todos (compatibilidade)
