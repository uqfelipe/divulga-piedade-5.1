

## Plano: Notificações Segmentadas no Admin

### Contexto
Atualmente o painel admin envia notificações apenas para **todos os usuários** (`todos=true`). O objetivo é adicionar 3 modos de envio:
1. **Todos** -- comportamento atual
2. **Por cidade** -- enviar para todos os usuários de uma cidade específica
3. **Usuário específico** -- buscar e selecionar um ou mais usuários

### Mudanças Necessárias

#### 1. Nova função no banco de dados (Migration)
Criar `send_targeted_notification` (SECURITY DEFINER, admin-only) que:
- Recebe: título, mensagem, tipo, url, modo (`all` / `city` / `users`), cidades (jsonb) ou lista de user_ids (uuid[])
- Modo `all`: insere 1 registro com `todos=true` e `user_id=00000000...` (como hoje)
- Modo `city`: consulta `profiles` filtrando por interseção de cidade (jsonb) e insere 1 notificação por usuário encontrado
- Modo `users`: insere 1 notificação por user_id fornecido
- Retorna quantidade de notificações inseridas

#### 2. Atualizar `AdminPushNotifications.tsx`
- Adicionar estado `targetMode`: `'all' | 'city' | 'users'`
- Adicionar seletor de público-alvo com 3 opções (radio ou select)
- Quando `city`: exibir `CityMultiSelect` para escolher a(s) cidade(s)
- Quando `users`: exibir campo de busca que consulta `profiles_public` por nome/username, com chips dos selecionados
- Atualizar a mutation para chamar a RPC `send_targeted_notification` em vez de insert direto
- Atualizar o preview e o diálogo de confirmação para refletir o público-alvo
- No histórico, mostrar badge indicando o tipo de envio (todos / cidade X / N usuários)

#### 3. Ajustes no histórico
Adicionar coluna `target_info` (jsonb, nullable) na tabela `notifications` para armazenar metadados do envio (modo, cidades ou usernames), exibindo no histórico do admin.

### Detalhes Técnicos

```text
┌─────────────────────────────────────┐
│ Formulário Admin                     │
│                                     │
│  Público-alvo: [Todos ▼]           │
│    ○ Todos os usuários              │
│    ○ Por cidade                     │
│    ○ Usuários específicos           │
│                                     │
│  [Se cidade: CityMultiSelect]       │
│  [Se usuários: SearchInput + Chips] │
│                                     │
│  Título, Mensagem, Tipo, URL...     │
│  [Enviar]                           │
└─────────────────────────────────────┘
```

**Busca de usuários**: query em `profiles_public` filtrando `name` ou `username` via `ilike`, limitando a 10 resultados. Exibir avatar + nome + username. Permitir selecionar múltiplos com chips removíveis.

**Migration SQL** (resumo):
- `ALTER TABLE notifications ADD COLUMN target_info jsonb DEFAULT NULL`
- Criar função RPC `send_targeted_notification`

### Prioridade
1. Migration (tabela + função RPC)
2. UI do formulário com os 3 modos
3. Busca de usuários com debounce
4. Histórico com badge de segmentação

