

# Seletor de Cidade - Filtragem por Cidade

## Resumo

Quando o usuario acessar o app pela primeira vez (logado ou nao), sera exibida uma tela de selecao de cidade. As 3 opcoes serao: **Piedade de Caratinga**, **Caratinga** e **Pederneiras**. A cidade escolhida sera salva localmente (localStorage) e, para usuarios logados, tambem no perfil do banco de dados. Todo o conteudo da home sera filtrado pela cidade selecionada.

## Fluxo do usuario

```text
Usuario abre o app
       |
  Tem cidade salva no localStorage?
       |
   NAO --> Exibe tela de selecao de cidade
       |         |
       |    Seleciona cidade --> Salva no localStorage
       |         |                 (se logado, salva no perfil tambem)
       |         v
   SIM --> Carrega home filtrada pela cidade
```

O usuario podera trocar de cidade a qualquer momento pelo Header (icone de localizacao).

## Alteracoes

### 1. Criar contexto de cidade: `src/contexts/CityContext.tsx` (NOVO)

- Cria um React Context que gerencia a cidade selecionada
- Le/escreve no `localStorage` (chave `selected_city`)
- Expoe: `selectedCity`, `setSelectedCity`, `cities` (lista fixa), `needsCitySelection` (boolean)
- Quando o usuario logado troca de cidade, atualiza o campo `city` no perfil via Supabase
- Ao login, se o perfil ja tem `city` configurada e esta na lista, usa ela como padrao

### 2. Criar pagina de selecao de cidade: `src/pages/SelectCity.tsx` (NOVO)

- Tela fullscreen bonita com 3 cards de cidade
- Cada card com o nome da cidade e um icone de localizacao
- Ao selecionar, salva no contexto e redireciona para `/`
- Design: centralizado, com animacao framer-motion, no estilo visual do app (azul Facebook)
- As 3 cidades:
  - Piedade de Caratinga
  - Caratinga
  - Pederneiras

### 3. Atualizar rotas: `src/routes/index.tsx`

- Adicionar rota `/selecionar-cidade` para a pagina SelectCity
- No componente Router, verificar se `needsCitySelection` e true. Se sim, redirecionar para `/selecionar-cidade` (exceto em rotas publicas como termos, politica, login, etc.)

### 4. Atualizar Header: `src/components/Header.tsx`

- Adicionar um botao/chip ao lado do logo mostrando a cidade atual (ex: icone MapPin + "Piedade de Caratinga")
- Ao clicar, abre um dropdown ou dialog para trocar de cidade
- Design discreto e elegante

### 5. Filtrar dados por cidade

Cada hook/componente que busca dados precisara receber a cidade e filtrar:

**`src/hooks/useHomeData.tsx`** - Businesses:
- Adicionar filtro `.eq('address_city', selectedCity)` na query de `business_profiles_public`

**`src/components/home/DriversSection.tsx`** - Drivers:
- Adicionar filtro `.eq('city', selectedCity)` na query de `drivers_public`

**`src/hooks/useSellItemsInfiniteScroll.tsx`** - Sell Items:
- Adicionar filtro `.eq('location', selectedCity)` ou `.ilike('location', '%selectedCity%')` nos itens a venda

**`src/hooks/useNews.tsx`** - Noticias:
- Noticias NAO serao filtradas por cidade (sao globais para todas as cidades)

**`src/hooks/usePharmacyShift.tsx`** - Farmacias de plantao:
- Considerar se devem ser filtradas (depende se ha dados por cidade)

**`src/hooks/useBusSchedules.tsx`** - Horarios de onibus:
- Considerar filtro por cidade se aplicavel

### 6. Atualizar `src/App.tsx` ou `src/main.tsx`

- Envolver a app com `CityProvider`

### 7. Registro de usuario: `src/components/auth/EmailLoginForm.tsx`

- Adicionar campo de selecao de cidade no formulario de registro (Select com as 3 cidades)
- Salvar a cidade selecionada tanto no localStorage quanto no metadata do signup
- O trigger `handle_new_user` ja salva o campo `city` se passado nos metadados

## Detalhes tecnicos

### Constantes de cidades
```typescript
export const AVAILABLE_CITIES = [
  'Piedade de Caratinga',
  'Caratinga', 
  'Pederneiras'
] as const;

export type AvailableCity = typeof AVAILABLE_CITIES[number];
```

### localStorage
- Chave: `selected_city`
- Valor: string com o nome da cidade

### Sincronizacao com perfil
- Ao selecionar cidade (logado): atualiza `profiles.city` via Supabase
- Ao fazer login: se `profiles.city` existe e esta na lista, usa como cidade selecionada

### Filtros no banco
- `business_profiles_public.address_city` = cidade selecionada
- `drivers_public.city` = cidade selecionada
- `sell_items.location` = cidade selecionada (ou ilike para match parcial)

## Resumo de arquivos

| Arquivo | Tipo |
|---------|------|
| `src/contexts/CityContext.tsx` | NOVO - Contexto de cidade |
| `src/pages/SelectCity.tsx` | NOVO - Pagina de selecao |
| `src/routes/index.tsx` | EDITAR - Adicionar rota e redirect |
| `src/components/Header.tsx` | EDITAR - Mostrar cidade + trocar |
| `src/hooks/useHomeData.tsx` | EDITAR - Filtrar businesses |
| `src/components/home/DriversSection.tsx` | EDITAR - Filtrar drivers |
| `src/hooks/useSellItemsInfiniteScroll.tsx` | EDITAR - Filtrar sell items |
| `src/components/auth/EmailLoginForm.tsx` | EDITAR - Campo cidade no registro |
| `src/main.tsx` ou `src/App.tsx` | EDITAR - Adicionar CityProvider |

