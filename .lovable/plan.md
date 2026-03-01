
# Otimizar carregamento inicial da pagina

## Problemas identificados

### 1. BusinessSection busca dados duplicados
O `BusinessSection` recebe `businesses` via props do `useHomeData`, mas **ignora esses dados** e faz sua propria query no `useEffect` (linhas 43-100). Isso causa duas requests identicas ao Supabase no carregamento inicial.

### 2. DriversSection e importado de forma sincrona
No `Index.tsx`, `BusinessSection` e `DriversSection` sao importados com `import` estatico, enquanto todas as outras secoes usam `lazy()`. Isso forca o bundle dessas secoes a carregar no chunk principal.

### 3. AnimatePresence com mode="wait" bloqueia renderizacao
No router (`routes/index.tsx` linha 151), `AnimatePresence mode="wait"` faz com que a pagina nova so comece a renderizar apos a animacao de saida da pagina anterior terminar, adicionando ~300ms ao tempo percebido.

### 4. MaintenanceContext abre canal realtime separado
O `MaintenanceContext` cria seu proprio canal de realtime para `app_settings` (linhas 124-141), alem do canal consolidado em `useConsolidatedRealtime`. Sao dois canais WebSocket abertos simultaneamente.

## Mudancas planejadas

### Tarefa 1: Eliminar fetch duplicado no BusinessSection
- Remover o `useEffect` com `fetchRealBusinesses` do `BusinessSection.tsx`
- Usar diretamente os dados recebidos via props (`businesses`)
- Atualizar `useHomeData` para incluir a logica de ordenacao (favoritos primeiro) e filtro `oculto`
- Resultado: **1 request a menos ao Supabase** no carregamento da home

### Tarefa 2: Tornar DriversSection lazy
- No `Index.tsx`, trocar o import estatico de `DriversSection` por `lazy()`
- Envolve-lo em `LazySection` como as demais secoes
- Resultado: **chunk menor** para o carregamento inicial

### Tarefa 3: Remover AnimatePresence mode="wait"
- No `routes/index.tsx`, mudar `AnimatePresence mode="wait"` para `AnimatePresence mode="sync"` ou simplesmente remover o `mode`
- Isso permite que a nova pagina comece a renderizar imediatamente em vez de esperar a animacao de saida
- Resultado: **~300ms a menos** no tempo percebido de navegacao

### Tarefa 4: Mover realtime do MaintenanceContext para o canal consolidado
- Remover o canal `app-settings-changes` do `MaintenanceContext.tsx`
- Adicionar listener para `app_settings` no `useConsolidatedRealtime.ts`, disparando um evento customizado ou invalidando uma query
- Converter `MaintenanceContext` para usar `useQuery` em vez de estado manual, permitindo invalidacao via realtime consolidado
- Resultado: **1 canal WebSocket a menos**

### Tarefa 5: Lazy load do framer-motion no AnimatedSection
- Substituir o import direto de `motion` por CSS transitions simples (opacity + transform) no `AnimatedSection`
- O componente ja usa `useInView` do `react-intersection-observer`, entao basta trocar o `motion.div` por uma `div` com classes CSS condicionais
- Resultado: **framer-motion sai do chunk critico** da home (so carrega quando uma pagina com AnimatedPage for acessada)

## Resumo de impacto
- 1 request Supabase eliminada (BusinessSection)
- 1 canal WebSocket eliminado (MaintenanceContext)
- Chunk inicial menor (DriversSection lazy + framer-motion removido do AnimatedSection)
- Navegacao mais rapida (sem AnimatePresence blocking)
