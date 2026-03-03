
# Integracao OneSignal Push Notifications

## Resumo
Implementar notificacoes push profissionais via OneSignal no PWA, com painel de envio no Admin e inicializacao automatica do SDK no frontend.

## Arquitetura

```text
+-------------------+       +---------------------+       +-------------------+
|   Admin Panel     | ----> | Edge Function       | ----> | OneSignal REST API |
| (Enviar Push)     |       | send-push-notification|      | POST /v1/notifications
+-------------------+       +---------------------+       +-------------------+
                                                                    |
                                                                    v
+-------------------+                                      +-------------------+
| Usuarios PWA      | <----------------------------------- | Push via Browser  |
| (OneSignal SDK)   |                                      | Web Push API      |
+-------------------+                                      +-------------------+
```

## Etapas

### 1. Armazenar credenciais como secrets
- **ONESIGNAL_APP_ID**: `62ceab9b-f48b-43da-930a-22746d334eae`
- **ONESIGNAL_REST_API_KEY**: `os_v2_app_mlhkxg7urnb5veykej2g2m2ov3y5qzmsmvgultfzwp3mpfhxvlmnkp7pzdawxhsqmfooiijufkmlnmyzttmiyytbyfxno6w7g66rycy`

### 2. Service Worker do OneSignal
Copiar o arquivo `OneSignalSDKWorker.js` que voce enviou para `public/OneSignalSDKWorker.js` com o conteudo:
```js
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
```

O Workbox (vite-plugin-pwa) precisa ser configurado para **nao** interceptar este arquivo, adicionando-o ao `navigateFallbackDenylist`.

### 3. Inicializar OneSignal SDK no frontend
- Adicionar o script CDN do OneSignal no `index.html`
- Inicializar com `OneSignal.init({ appId: "62ceab9b-..." })` no carregamento da pagina
- O App ID e publico (como a anon key do Supabase), seguro para ficar no frontend

### 4. Edge Function `send-push-notification`
Criar `supabase/functions/send-push-notification/index.ts` que:
- Valida que o usuario e admin (via JWT + `get_my_role` RPC)
- Recebe `title`, `message`, `url` (opcional), `segment` (padrao: "Subscribed Users")
- Faz POST para `https://onesignal.com/api/v1/notifications` usando a REST API Key
- Retorna resultado da API

### 5. Componente Admin - Aba "Notificacoes Push"
Criar `src/components/admin/AdminPushNotifications.tsx`:
- Formulario profissional estilo WhatsApp com:
  - **Titulo** (obrigatorio, max 50 chars)
  - **Mensagem** (obrigatorio, max 200 chars)
  - **URL de redirecionamento** (opcional) - para onde o usuario vai ao clicar
  - Preview visual da notificacao em tempo real
  - Contador de caracteres
  - Botao de envio com confirmacao (AlertDialog)
  - Feedback de sucesso/erro com contagem de destinatarios
- Adicionar nova aba "Push" no `Admin.tsx` com icone `Bell`

### 6. Ajustes no PWA config
- Adicionar `OneSignalSDKWorker.js` ao `navigateFallbackDenylist` do Workbox para evitar conflito
- Excluir o worker do OneSignal dos glob patterns de cache

---

## Detalhes Tecnicos

### Edge Function - Payload OneSignal
```json
{
  "app_id": "62ceab9b-...",
  "included_segments": ["Subscribed Users"],
  "headings": { "pt": "Titulo" },
  "contents": { "pt": "Mensagem" },
  "url": "https://divulgacaratinga.com/news",
  "chrome_web_icon": "https://divulgacaratinga.com/pwa-192x192.png",
  "chrome_web_badge": "https://divulgacaratinga.com/favicon.png"
}
```

### Seguranca
- A REST API Key fica apenas no edge function (server-side), nunca exposta no frontend
- O App ID e publico por design (necessario para o SDK)
- O endpoint exige autenticacao admin via JWT

### Arquivos modificados/criados
| Arquivo | Acao |
|---------|------|
| `public/OneSignalSDKWorker.js` | Criar |
| `index.html` | Adicionar script OneSignal SDK |
| `vite.config.ts` | Ajustar Workbox denylist |
| `supabase/functions/send-push-notification/index.ts` | Criar edge function |
| `supabase/config.toml` | Adicionar config da funcao |
| `src/components/admin/AdminPushNotifications.tsx` | Criar componente admin |
| `src/pages/Admin.tsx` | Adicionar aba Push |
