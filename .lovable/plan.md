

# Corrigir Push Notifications - Nenhum Subscriber Registrado no OneSignal

## Diagnostico

Analisando os dados do banco, **todas as notificacoes enviadas tem `onesignal_id` vazio e `recipients: 0`**. Isso confirma que:

1. A Edge Function funciona corretamente (retorna 200)
2. A API do OneSignal aceita o request, mas retorna 0 destinatarios
3. **O problema raiz: nenhum dispositivo esta registrado como subscriber no OneSignal**, mesmo com permissao concedida no PWA

## Causa Raiz

O OneSignal SDK precisa de configuracao explicita do `serviceWorker` no `init()` para funcionar corretamente quando ha outro Service Worker (Workbox/PWA) no mesmo site. Sem isso, o OneSignal nao consegue registrar o service worker dele e os usuarios nunca aparecem como subscribers.

Alem disso, a Edge Function nao esta logando a resposta completa do OneSignal, dificultando o debug.

## Plano de Correcao

### 1. Configurar o Service Worker do OneSignal explicitamente no `index.html`

Adicionar `serviceWorkerParam` e `path` na chamada `OneSignal.init()` para que o SDK saiba exatamente onde encontrar o Service Worker:

```javascript
await OneSignal.init({
  appId: "62ceab9b-f48b-43da-930a-22746d334eae",
  safari_web_id: "web.onesignal.auto.13f7d09c-87f4-478e-9a86-b96c3b883b5b",
  notifyButton: { enable: true },
  serviceWorkerParam: { scope: "/push/onesignal/" },
  path: "/",
  promptOptions: {
    slidedown: {
      prompts: [{
        type: "push",
        autoPrompt: true,
        text: {
          actionMessage: "Deseja receber notificacoes de Divulga Caratinga?",
          acceptButton: "Permitir",
          cancelButton: "Agora nao",
        },
        delay: { pageViews: 1, timeDelay: 1 },
      }],
    },
  },
});
```

O `serviceWorkerParam: { scope: "/push/onesignal/" }` evita conflito de escopo com o Workbox Service Worker (que usa `/`).

### 2. Adicionar log detalhado na Edge Function `send-push-notification`

Logar a resposta completa do OneSignal para facilitar debug futuro:

```javascript
console.log("OneSignal full response:", JSON.stringify(result));
```

### 3. Atualizar a denylist do Workbox no `vite.config.ts`

Garantir que o Workbox nao intercepte rotas do OneSignal:

```javascript
navigateFallbackDenylist: [/^\/~oauth/, /^\/OneSignalSDKWorker\.js$/, /^\/push\//],
```

## Arquivos Modificados

| Arquivo | Acao |
|---------|------|
| `index.html` | Adicionar `serviceWorkerParam` e `path` no OneSignal.init() |
| `supabase/functions/send-push-notification/index.ts` | Adicionar log da resposta completa do OneSignal |
| `vite.config.ts` | Adicionar `/push/` na denylist do Workbox |

## Apos a Correcao

Voce precisara:
1. **Publicar o site** (frontend precisa ser atualizado)
2. **Limpar o Service Worker antigo** no navegador/PWA (Configuracoes do site > Limpar dados do site)
3. **Reinstalar o PWA** ou acessar novamente pelo navegador
4. O prompt do OneSignal vai aparecer novamente - aceite para se registrar como subscriber
5. Envie uma notificacao de teste pelo painel admin e verifique se `recipients` agora mostra > 0

