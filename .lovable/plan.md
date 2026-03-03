

# Prompt Nativo Automatico do OneSignal

## O que sera feito
Configurar o OneSignal SDK para exibir automaticamente o prompt nativo de permissao de notificacoes quando o usuario acessa o site pela primeira vez, sem precisar clicar em nenhum botao.

## Alteracao

**Arquivo: `index.html`** - Adicionar `autoPrompt: true` na configuracao do OneSignal SDK:

```javascript
await OneSignal.init({
  appId: "62ceab9b-f48b-43da-930a-22746d334eae",
  safari_web_id: "web.onesignal.auto.13f7d09c-87f4-478e-9a86-b96c3b883b5b",
  notifyButton: {
    enable: true,
  },
  promptOptions: {
    slidedown: {
      prompts: [
        {
          type: "push",
          autoPrompt: true,
          text: {
            actionMessage: "Deseja receber notificacoes de Divulga Caratinga?",
            acceptButton: "Permitir",
            cancelButton: "Agora nao",
          },
          delay: {
            pageViews: 1,
            timeDelay: 3,
          },
        },
      ],
    },
  },
});
```

### Comportamento
- Apos 3 segundos na primeira visita, aparece um slidedown amigavel perguntando se o usuario quer receber notificacoes
- Se o usuario aceitar, o prompt nativo do navegador aparece em seguida
- Se recusar, nao sera perguntado novamente ate a proxima sessao
- O botao flutuante (notifyButton) continua disponivel para quem recusou e quiser ativar depois

### Arquivo modificado
| Arquivo | Acao |
|---------|------|
| `index.html` | Adicionar `promptOptions` com slidedown automatico |

