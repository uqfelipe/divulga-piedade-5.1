
# Analytics de Notificacoes Push

## Resumo
Criar um sistema completo de historico e analytics de notificacoes push, salvando cada envio no banco de dados e consultando a API do OneSignal para obter metricas de entrega, cliques e dismissals.

## Arquitetura

```text
+-------------------+       +---------------------+       +-------------------+
|   Admin envia     | ----> | send-push-notification| ---> | OneSignal API     |
|   notificacao     |       | (salva no DB + envia)|       | POST /notifications
+-------------------+       +---------------------+       +-------------------+
                                                                    |
                                                           returns notification_id
                                                                    |
+-------------------+       +---------------------+       +-------------------+
|   Admin ve stats  | ----> | push-notification-  | ----> | OneSignal API     |
|   no painel       |       | stats (edge fn)     |       | GET /notifications/{id}
+-------------------+       +---------------------+       +-------------------+
```

## Etapas

### 1. Criar tabela `push_notifications` no banco
Armazena o historico de cada notificacao enviada com o ID retornado pelo OneSignal.

```sql
CREATE TABLE public.push_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  onesignal_id TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  url TEXT,
  segment TEXT DEFAULT 'Subscribed Users',
  recipients INTEGER DEFAULT 0,
  sent_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comentarios
COMMENT ON TABLE public.push_notifications IS 'Historico de notificacoes push enviadas via OneSignal';

-- RLS
ALTER TABLE public.push_notifications ENABLE ROW LEVEL SECURITY;

-- Somente admins podem ver/inserir
CREATE POLICY "Admins can manage push notifications"
  ON public.push_notifications FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Trigger updated_at
CREATE TRIGGER handle_push_notifications_updated_at
  BEFORE UPDATE ON public.push_notifications
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
```

### 2. Atualizar edge function `send-push-notification`
Apos enviar com sucesso para o OneSignal, salvar o registro na tabela `push_notifications` usando o service role key (para contornar RLS no contexto da funcao).

### 3. Criar edge function `push-notification-stats`
Nova funcao que:
- Valida admin (mesmo padrao da funcao de envio)
- Recebe `onesignal_id` como parametro
- Faz GET para `https://onesignal.com/api/v1/notifications/{onesignal_id}?app_id=...`
- Retorna metricas: `successful` (entregues), `converted` (clicaram), `failed`, `remaining`, `errored`

### 4. Atualizar componente `AdminPushNotifications.tsx`
Adicionar uma segunda secao abaixo do formulario com:
- **Historico de notificacoes**: lista as ultimas notificacoes enviadas (da tabela `push_notifications`)
- Para cada notificacao, mostrar: titulo, data de envio, destinatarios
- Botao "Ver stats" que consulta a edge function `push-notification-stats` e exibe:
  - Entregues (successful)
  - Clicaram (converted)
  - Falharam (failed)
  - Taxa de clique (converted/successful * 100)

### 5. Configurar a nova edge function
Adicionar `push-notification-stats` ao `supabase/config.toml` com `verify_jwt = false`.

## Detalhes Tecnicos

### Metricas do OneSignal (GET /v1/notifications/{id})
A API retorna campos como:
- `successful`: numero de dispositivos que receberam
- `converted`: numero de dispositivos que clicaram
- `failed`: numero de falhas
- `remaining`: ainda em processamento
- `errored`: erros

### Arquivos modificados/criados
| Arquivo | Acao |
|---------|------|
| Migracao SQL | Criar tabela `push_notifications` |
| `supabase/functions/send-push-notification/index.ts` | Salvar registro no DB apos envio |
| `supabase/functions/push-notification-stats/index.ts` | Criar - consulta stats do OneSignal |
| `supabase/config.toml` | Adicionar config da nova funcao |
| `src/components/admin/AdminPushNotifications.tsx` | Adicionar historico + stats |
