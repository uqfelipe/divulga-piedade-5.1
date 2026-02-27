

# Corrigir o banner de instalacao PWA para Android/Chrome

## Problema identificado

O componente `InstallPrompt.tsx` (linha 18) so mostra o banner quando o dispositivo e iOS:

```text
if (shouldShowPrompt && isIOS) {  // <-- Bug: ignora Android/Chrome
  setShowBanner(true);
}
```

Para Android/Chrome, o banner nunca aparece. Alem disso, o hook `useInstallPrompt.ts` nao chama `e.preventDefault()` no evento `beforeinstallprompt`, o que e necessario para controlar quando o prompt nativo e exibido.

## Correcoes

### 1. Hook `useInstallPrompt.ts` - Adicionar `e.preventDefault()`

No handler do evento `beforeinstallprompt`, adicionar `e.preventDefault()` para impedir o mini-infobar padrao do Chrome e permitir o controle manual do prompt.

### 2. Componente `InstallPrompt.tsx` - Mostrar banner para todos os dispositivos

- Remover a condicao `&& isIOS` na linha 18, ficando apenas `if (shouldShowPrompt)`
- Adicionar um botao "Instalar Agora" para Android/Chrome que chama `promptInstall()` do hook
- Manter o guia passo-a-passo existente como fallback para iOS
- O componente tera dois fluxos visuais:
  - **Android/Chrome**: Botao direto "Instalar Agora" que dispara o prompt nativo
  - **iOS**: Guia passo-a-passo existente (Compartilhar > Adicionar a Tela de Inicio)

## Arquivos alterados

| Arquivo | Alteracao |
|---------|-----------|
| `src/hooks/pwa/useInstallPrompt.ts` | Adicionar `e.preventDefault()` no handler |
| `src/components/pwa/InstallPrompt.tsx` | Remover filtro iOS, adicionar botao de instalacao para Android/Chrome |

## Detalhes tecnicos

- O `e.preventDefault()` e necessario conforme a especificacao Web App Manifest para deferrar o prompt
- O `promptInstall()` ja existe no hook e funciona corretamente -- so precisa ser conectado ao botao no componente
- O banner continuara respeitando a logica de dismiss (3 horas) e deteccao de app ja instalado

