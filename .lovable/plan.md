
## Corrigir mensagem ao clicar "Anunciar Item" sem estar logado

### Problema atual
Quando o usuario nao esta logado e clica em "Anunciar Item", o codigo tenta verificar `profile?.whatsapp` e `profile?.avatar_url` — que sao `undefined` para usuarios deslogados — e mostra a mensagem "Complete seu perfil / Adicione WhatsApp e uma foto de perfil antes de anunciar", redirecionando para `/complete-sell-profile`. Isso e confuso porque o usuario nem esta logado.

### Solucao
Adicionar uma verificacao de login **antes** da verificacao de perfil na funcao `handleNavigateToCreateSellItem`.

### Alteracao

**`src/components/sellItems/CreateSellItemCard.tsx`**
- Na funcao `handleNavigateToCreateSellItem` (linha 29), adicionar uma verificacao no inicio:
  - Se `!user`, mostrar toast com titulo "Login necessario" e descricao "Voce precisa estar logado para anunciar no aplicativo." (variant `destructive`) e redirecionar para `/login`. Retornar sem continuar.
- O restante da logica (verificacao de WhatsApp/avatar) permanece igual para usuarios logados.
