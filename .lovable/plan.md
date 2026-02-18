

## Adicionar opcao "Nao mostrar novamente" no alerta do WhatsApp

### O que muda
Quando o usuario clicar em "Prosseguir para WhatsApp", ele podera marcar uma opcao "Nao mostrar novamente". Se marcada, nas proximas vezes o clique em "Chamar no WhatsApp" abrira direto o WhatsApp sem exibir o aviso.

A preferencia sera salva no `localStorage` do navegador.

### Alteracoes

**1. `src/components/common/ElegantAlert.tsx`**
- Adicionar prop opcional `showDontShowAgain?: boolean` e `onDontShowAgainChange?: (checked: boolean) => void`
- Quando ativada, renderizar um checkbox com label "Nao mostrar novamente" entre a mensagem e os botoes de acao
- Usar o componente `Checkbox` do Radix ja existente no projeto

**2. `src/components/sellItems/SellItemCard.tsx`**
- Na funcao `handleContactWhatsapp`: verificar se existe a chave `hideWhatsAppWarning` no `localStorage`. Se `true`, chamar `proceedToWhatsApp()` direto sem abrir o alerta.
- Adicionar estado local `dontShowAgain` para controlar o checkbox.
- Ao confirmar no alerta com o checkbox marcado, salvar `localStorage.setItem('hideWhatsAppWarning', 'true')` antes de prosseguir.
- Passar as novas props `showDontShowAgain` e `onDontShowAgainChange` ao `ElegantAlert` do WhatsApp.

### Detalhes tecnicos

O `ElegantAlert` ganha duas props opcionais, mantendo retrocompatibilidade total com todos os outros usos existentes (delete, hide, sold, etc).

O checkbox usara o estilo do `@radix-ui/react-checkbox` ja instalado, com label "Nao mostrar novamente" alinhado abaixo da mensagem.

