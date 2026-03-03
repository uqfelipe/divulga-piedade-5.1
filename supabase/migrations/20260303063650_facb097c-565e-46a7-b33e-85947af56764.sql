
-- Tabela para histórico de notificações push enviadas via OneSignal
CREATE TABLE public.push_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  onesignal_id TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  url TEXT,
  segment TEXT DEFAULT 'Subscribed Users',
  recipients INTEGER DEFAULT 0,
  sent_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.push_notifications IS 'Histórico de notificações push enviadas via OneSignal';
COMMENT ON COLUMN public.push_notifications.onesignal_id IS 'ID da notificação retornado pela API do OneSignal';
COMMENT ON COLUMN public.push_notifications.recipients IS 'Quantidade de destinatários no momento do envio';
COMMENT ON COLUMN public.push_notifications.sent_by IS 'ID do administrador que enviou a notificação';

-- Habilitar RLS
ALTER TABLE public.push_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_notifications FORCE ROW LEVEL SECURITY;

-- Somente admins podem gerenciar
CREATE POLICY "Admins can manage push notifications"
  ON public.push_notifications FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Trigger updated_at
CREATE TRIGGER handle_push_notifications_updated_at
  BEFORE UPDATE ON public.push_notifications
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Grants mínimos
REVOKE ALL ON public.push_notifications FROM anon, authenticated;
GRANT SELECT, INSERT ON public.push_notifications TO authenticated;
