
# Mudar fundo da splash screen do PWA para branco

## Problema
A tela de abertura (splash screen) do PWA aparece com fundo preto/escuro (#0a0a0a) ao abrir o aplicativo, como mostrado na screenshot.

## Mudanca

### 1. `vite.config.ts` (linha 25)
- Alterar `background_color: '#0a0a0a'` para `background_color: '#ffffff'`
- Isso muda a cor de fundo da splash screen gerada pelo manifest do PWA

### 2. `index.html` (linha 33)
- Alterar o `theme-color` do dark mode de `#0a0a0a` para `#ffffff` na meta tag, para que a barra de status tambem fique branca durante o carregamento inicial

Essas duas mudancas garantem que ao abrir o app instalado, o fundo da splash screen sera branco em vez de preto.
