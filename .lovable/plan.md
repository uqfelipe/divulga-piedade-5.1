
# Usar prompt nativo do navegador para notificacoes

## Problema
O OneSignal esta mostrando seu proprio dialog customizado ("Subscribe to our notifications...") antes do prompt nativo do navegador. O usuario quer que apareca diretamente o prompt nativo do sistema operacional/navegador ("Permitir que o app envie notificacoes?").

## Solucao
Alterar a inicializacao do OneSignal no `index.html` para:
1. Desativar o `slidedown` prompt customizado do OneSignal com `autoPrompt: false`
2. Chamar `OneSignal.Notifications.requestPermission()` logo apos o init, que dispara diretamente o prompt nativo do navegador

## Alteracao

**Arquivo: `index.html`** (linhas 281-286)

Substituir o bloco de inicializacao do OneSignal por:

```js
window.OneSignalDeferred = window.OneSignalDeferred || [];
window.OneSignalDeferred.push(async function(OneSignal) {
  await OneSignal.init({
    appId: "62ceab9b-f48b-43da-930a-22746d334eae",
    notifyButton: { enable: false },
    promptOptions: { autoPrompt: false }
  });
  // Dispara o prompt nativo do navegador diretamente
  OneSignal.Notifications.requestPermission();
});
```

Isso remove o dialog customizado do OneSignal e mostra apenas o prompt nativo do celular/navegador, que e o comportamento desejado.
