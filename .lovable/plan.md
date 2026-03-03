
# Notificacoes em Cache Local (localStorage) com Limpeza Automatica do Banco

## Resumo

Mover o gerenciamento de notificacoes para localStorage no dispositivo do usuario. O banco de dados continua sendo usado apenas como canal de broadcast temporario (necessario para Realtime funcionar), mas com limpeza automatica. Todas as acoes do usuario (ler, deletar) acontecem apenas no localStorage, sem escrever no banco.

## Como vai funcionar

```text
Admin/Sistema --> INSERT no banco --> Realtime --> Cliente recebe
                                                       |
                                                       v
                                                  localStorage
                                                  (permanente)
                                                       |
                                          Usuario le/deleta aqui
                                          (sem tocar no banco)

Banco: limpeza automatica de notificacoes > 7 dias
```

## Arquivos a modificar

### 1. `src/hooks/useNotifications.tsx` - Reescrita completa

**Novo fluxo:**
- No primeiro load, busca notificacoes do banco (para pegar as que chegaram enquanto estava offline)
- Faz merge com o que ja esta no localStorage (evita duplicatas pelo `id`)
- Salva tudo no localStorage
- Todas as acoes (marcar como lida, deletar, deletar todas) operam APENAS no localStorage
- Realtime continua funcionando: quando chega nova notificacao via postgres_changes, adiciona ao localStorage e mostra toast
- Limite de 100 notificacoes no localStorage (as mais antigas sao descartadas)

**Resultado:** Zero escritas no banco para acoes do usuario. Notificacoes persistem entre sessoes no dispositivo.

### 2. `src/pages/Notifications.tsx` - Ajuste minimo

- Nenhuma mudanca estrutural necessaria, pois ja consome o hook `useNotifications`
- O hook continua retornando a mesma interface (`notifications`, `unreadCount`, `markAsRead`, `deleteNotification`, etc.)

### 3. `src/components/admin/AdminPushNotifications.tsx` - Sem mudanca

- Admin continua inserindo no banco (necessario para Realtime broadcast)
- O historico do admin continua lendo do banco (apenas para referencia do admin)

### 4. Nova Edge Function: `cleanup-old-notifications`

- Cron job que deleta notificacoes com mais de 7 dias da tabela `notifications`
- Isso mantem o banco limpo automaticamente
- As notificacoes ja estarao salvas no localStorage dos usuarios que as receberam

### 5. `supabase/config.toml` - Adicionar schedule

- Agendar `cleanup-old-notifications` para rodar diariamente

## Detalhes tecnicos do localStorage

- Chave: `app-notifications-{userId}`
- Estrutura: array de objetos Notification (mesma interface atual)
- Campo `read` gerenciado localmente
- Limite: 100 notificacoes (FIFO - first in, first out)
- Merge inteligente: ao buscar do banco, so adiciona as que nao existem no localStorage (por `id`)

## O que NAO muda

- `create_notification` (funcao do banco) continua funcionando normalmente
- Notificacoes pessoais criadas por webhooks, triggers e edge functions continuam sendo inseridas no banco
- Realtime continua entregando em tempo real
- A interface visual da pagina de notificacoes permanece identica
- O admin continua gerenciando notificacoes globais pelo painel

## Beneficios

- Banco de dados nao acumula notificacoes indefinidamente (limpeza automatica em 7 dias)
- Acoes do usuario (ler/deletar) sao instantaneas (sem latencia de rede)
- Funciona offline para acoes de leitura/exclusao
- Notificacoes pessoais do usuario nao se perdem (ficam no dispositivo)
