
# Adicionar Opção de Exclusão de Notificação no Popover do Header

## Contexto

A imagem enviada mostra o popover de notificações do `Header.tsx` (o painel que aparece ao clicar no ícone de sino). Atualmente, cada item do popover exibe título, mensagem e tempo, mas **não tem botão de exclusão individual**.

A página `/notifications` já possui a opção de excluir (com botão de lixeira que aparece no hover via `NotificationCard`), mas o popover rápido do header não tem.

## O Que Mudar

### Arquivo: `src/components/Header.tsx`

**Mudanças necessárias:**

1. Importar `deleteNotification` do hook `useNotifications` (já importado na linha 24).
2. Importar os ícones `Trash2` e `X` de `lucide-react`.
3. Em cada item da lista `latestNotifications.map(...)`, adicionar um botão de lixeira que:
   - Aparece ao passar o mouse (via `group` + `group-hover:flex`)
   - Chama `deleteNotification(notification.id)` ao clicar
   - Usa `e.stopPropagation()` para não navegar para `/notifications` ao deletar

**Exemplo da mudança no item da lista:**

```tsx
// Antes — sem controles individuais
<div className="px-4 py-2 hover:bg-accent cursor-pointer flex gap-3 items-start"
     onClick={navigateToNotifications}>
  ...conteúdo...
</div>

// Depois — com botão de exclusão no hover
<div className="group px-4 py-2 hover:bg-accent cursor-pointer flex gap-3 items-start relative"
     onClick={navigateToNotifications}>
  ...conteúdo...
  <button
    className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-destructive transition-opacity"
    onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
    title="Remover notificação"
  >
    <Trash2 className="h-3 w-3" />
  </button>
</div>
```

4. Também verificar se a notificação tem `can_delete` (por consistência com a página `/notifications`) — só mostrar o botão se `can_delete !== false`.

## Arquivo Modificado

| Arquivo | Alteração |
|---|---|
| `src/components/Header.tsx` | Adicionar botão de exclusão por notificação no popover, com ícone Trash2, visível no hover, chamando `deleteNotification` |
