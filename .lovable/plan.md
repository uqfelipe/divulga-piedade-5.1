

## Problema

Quando o usuário deleta uma notificação, ela é removida apenas da lista local. Porém, na próxima sincronização com o banco (ao reabrir o site ou após 60s), a função `mergeNotifications` re-adiciona as notificações deletadas porque não há registro de quais IDs foram removidos pelo usuário.

## Solução

Manter uma lista de **IDs deletados** no `localStorage` (chave `app-notifications-deleted-{userId}`). Na hora do merge, filtrar os IDs deletados para que nunca voltem.

## Mudanças em `src/hooks/useNotifications.tsx`

1. **Novas funções** `loadDeletedIds(userId)` e `saveDeletedIds(userId, ids)` — gerenciam um `Set<string>` de IDs deletados no localStorage
2. **`mergeNotifications`** recebe o set de deleted IDs e ignora notificações com esses IDs
3. **`deleteNotification`** e **`deleteAllNotifications`** adicionam os IDs removidos ao set de deletados
4. **Limpeza automática**: manter no máximo 500 IDs deletados (FIFO) para não inflar o storage indefinidamente
5. **Realtime INSERT handler**: se o ID já está nos deletados, ignorar (edge case)

Nenhuma mudança no banco de dados é necessária.

