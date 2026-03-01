
## Sistema Avancado de Cache e Carregamento Progressivo

### Diagnostico Atual

O projeto ja possui uma base solida:
- **Service Worker (Workbox/VitePWA)**: Cache First para estaticos, Network First para API, runtime caching para imagens externas
- **Skeleton loaders**: LoadingScreen com fade-in
- **OfflineIndicator**: Banner "Sem conexao"
- **IndexedDB**: Para acoes offline (reactions, favorites, etc.)
- **React Query**: staleTime/gcTime configurados

### O Que Falta (e Sera Implementado)

---

**1. Persistir Cache do React Query no localStorage**

Quando o usuario atualiza a pagina, o React Query perde todos os dados em memoria. Isso causa tela branca ou skeletons desnecessarios. A solucao e persistir o cache usando `@tanstack/react-query-persist-client` + `createSyncStoragePersister`.

- Instalar `@tanstack/react-query-persist-client`
- Configurar em `App.tsx` com `PersistQueryClientProvider`
- Dados ficam disponiveis instantaneamente no refresh (sem tela branca)
- Cache persistido com TTL de 24h e tamanho limitado

**2. Mudar API Supabase para Stale-While-Revalidate no Service Worker**

Atualmente a API usa `NetworkFirst` (espera a rede ou timeout de 10s). Com `StaleWhileRevalidate`, o usuario ve os dados do cache imediatamente enquanto a rede atualiza em background.

- Alterar `vite.config.ts`: handler da API Supabase de `NetworkFirst` para `StaleWhileRevalidate`
- Manter `NetworkFirst` apenas para chamadas de autenticacao (`/auth/`)

**3. Background Sync ao Reconectar**

O evento `connectionRestored` ja e disparado mas ninguem o consome para re-sincronizar dados. Criar um hook `useBackgroundSync` que:

- Escuta o evento `connectionRestored`
- Invalida todas as queries do React Query para buscar dados frescos
- Sincroniza acoes offline pendentes do IndexedDB
- Mostra toast discreto "Dados atualizados"

**4. Versionamento de Cache Explicito**

Adicionar constante de versao do cache no `vite.config.ts` como prefixo nos nomes dos caches do Workbox. O Workbox ja limpa caches antigos automaticamente via precache manifest, mas nomes versionados facilitam debug e garantem limpeza em deploys grandes.

---

### Detalhes Tecnicos

**Arquivo: `src/App.tsx`**
- Substituir `QueryClientProvider` por `PersistQueryClientProvider` do pacote `@tanstack/react-query-persist-client`
- Criar persister com `createSyncStoragePersister` usando localStorage
- Configurar `maxAge` de 24h e `buster` com versao do app
- Queries sensiveis (auth, user-specific) serao excluidas da persistencia via `shouldDehydrateQuery`

**Arquivo: `vite.config.ts`**
- Alterar o runtimeCaching da API Supabase:
  - Manter `NetworkFirst` para URLs contendo `/auth/`
  - Usar `StaleWhileRevalidate` para demais chamadas (`/rest/`, storage queries)
- Adicionar prefixo de versao nos cacheName (ex: `v1-api-cache`)

**Arquivo: `src/hooks/useBackgroundSync.ts` (novo)**
- Hook que escuta `connectionRestored` e `online`
- Invalida queries stale do React Query
- Processa acoes pendentes do IndexedDB (`offlineActionsDB`)
- Executa cada acao pendente contra o Supabase e remove do IndexedDB em caso de sucesso
- Mostra toast ao concluir sync

**Arquivo: `src/App.tsx`**
- Adicionar `useBackgroundSync()` dentro do `RealtimeProvider`

**Arquivo: `src/hooks/useOnlineStatus.tsx`**
- Sem alteracoes necessarias (ja dispara `connectionRestored`)

### Resultado Esperado

| Cenario | Antes | Depois |
|---------|-------|--------|
| Refresh da pagina | Skeletons por 2-5s | Dados aparecem instantaneamente do cache persistido |
| Navegacao offline | Tela branca em rotas novas | Dados do cache visivel + banner "offline" |
| Volta online | Nada acontece | Sync automatico + toast "Dados atualizados" |
| Novo deploy | Cache pode conflitar | Versao do cache garante limpeza |
| API lenta | Espera ate 10s (NetworkFirst) | Mostra cache antigo imediatamente (StaleWhileRevalidate) |
