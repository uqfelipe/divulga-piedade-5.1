

# Remover OneSignal e Usar Notificacoes Nativas do Supabase

## Resumo

Remover completamente a integracao com OneSignal e substituir o painel de "Push Notifications" do admin por um sistema que cria notificacoes diretamente na tabela `notifications` do Supabase, visivel para todos os usuarios dentro do proprio site.

## O que sera removido

| Item | Arquivo |
|------|---------|
| SDK do OneSignal (script + init) | `index.html` |
| Service Worker do OneSignal | `public/OneSignalSDKWorker.js` |
| Edge Function de envio push | `supabase/functions/send-push-notification/index.ts` |
| Edge Function de stats | `supabase/functions/push-notification-stats/index.ts` |
| Configs no config.toml | `supabase/config.toml` (remover entries send-push-notification e push-notification-stats) |
| Referencias OneSignal no Workbox | `vite.config.ts` (limpar denylist e globIgnores) |

## O que sera alterado

### 1. `index.html`
- Remover o bloco `<!-- OneSignal SDK -->` completo (linhas 279-313): script src, OneSignalDeferred e init()

### 2. `public/OneSignalSDKWorker.js`
- Deletar o arquivo

### 3. `supabase/functions/send-push-notification/index.ts`
- Deletar a edge function inteira

### 4. `supabase/functions/push-notification-stats/index.ts`
- Deletar a edge function inteira

### 5. `supabase/config.toml`
- Remover as entries `[functions.send-push-notification]` e `[functions.push-notification-stats]`

### 6. `vite.config.ts`
- Limpar referencia ao OneSignal na denylist e globIgnores:
  - `navigateFallbackDenylist`: remover `/^\/OneSignalSDKWorker\.js$/` e `/^\/push\//`
  - `globIgnores`: remover `'**/OneSignalSDKWorker.js'`

### 7. `src/components/admin/AdminPushNotifications.tsx`
- Reescrever completamente para:
  - Formulario com titulo, mensagem, tipo (info/success/warning/error) e URL opcional
  - Ao enviar, inserir na tabela `notifications` com `todos = true` (notificacao global para todos os usuarios)
  - Historico mostrando notificacoes globais enviadas (filtradas por `todos = true`)
  - Opcao de deletar notificacoes do historico
  - Sem dependencia do OneSignal, sem edge functions, tudo direto via Supabase client

### 8. Tabela `push_notifications` no banco
- Nao sera alterada nem deletada (manter historico existente), mas o admin nao usara mais ela para enviar. As novas notificacoes irao para a tabela `notifications` com `todos = true`.

## Como funcionara o novo fluxo

1. Admin preenche titulo + mensagem no painel
2. Ao confirmar, faz `INSERT` na tabela `notifications` com `todos = true` e `user_id = '00000000-0000-0000-0000-000000000000'` (UUID placeholder para notificacoes globais)
3. O hook `useNotifications` ja busca notificacoes com `todos = true`, entao todos os usuarios verao automaticamente
4. O realtime channel `notifications-global-todos` ja existe e mostrara um toast quando a notificacao for criada
5. Os usuarios verao a notificacao na pagina de Notificacoes e no contador do sino

## Arquivos modificados

| Arquivo | Acao |
|---------|------|
| `index.html` | Remover bloco OneSignal SDK |
| `public/OneSignalSDKWorker.js` | Deletar |
| `supabase/functions/send-push-notification/index.ts` | Deletar |
| `supabase/functions/push-notification-stats/index.ts` | Deletar |
| `supabase/config.toml` | Remover entries das 2 functions |
| `vite.config.ts` | Limpar referencias OneSignal |
| `src/components/admin/AdminPushNotifications.tsx` | Reescrever para usar tabela notifications |

