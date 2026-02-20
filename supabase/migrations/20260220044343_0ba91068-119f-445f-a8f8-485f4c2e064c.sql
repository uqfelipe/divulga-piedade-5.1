
-- ============================================================
-- HARDENING DE SEGURANÇA DO BANCO — MIGRAÇÃO CONSOLIDADA
-- Etapa 1: REVOKE ALL + GRANT cirúrgico
-- Etapa 2: FORCE ROW LEVEL SECURITY em todas as tabelas
-- Etapa 3: Restringir policy de user_roles
-- ============================================================

-- ── ETAPA 1: REVOGAR todas as permissões excessivas ──────────
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- Views públicas — leitura para anon e authenticated
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
GRANT SELECT ON public.drivers_public TO anon, authenticated;

-- View de notificações — só para authenticated
GRANT SELECT ON public.notifications_with_user TO authenticated;

-- Tabelas públicas — leitura para anon e authenticated
GRANT SELECT ON public.app_settings TO anon, authenticated;
GRANT SELECT ON public.bus_schedules TO anon, authenticated;
GRANT SELECT ON public.pharmacy_shifts TO anon, authenticated;
GRANT SELECT ON public.news TO anon, authenticated;
GRANT SELECT ON public.advertisements TO anon, authenticated;
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT SELECT ON public.contact_categories TO anon, authenticated;
GRANT SELECT ON public.contacts TO anon, authenticated;
GRANT SELECT ON public.sell_items TO anon, authenticated;
GRANT SELECT ON public.post_comments TO anon, authenticated;
GRANT SELECT ON public.post_reactions TO anon, authenticated;
GRANT SELECT ON public.review_likes TO anon, authenticated;
GRANT SELECT ON public.game_scores TO anon, authenticated;
GRANT SELECT ON public.poll_votes TO anon, authenticated;
GRANT SELECT ON public.posts TO anon, authenticated;

-- Tabelas restritas — leitura apenas para authenticated
GRANT SELECT ON public.notifications TO authenticated;
GRANT SELECT ON public.user_favorites TO authenticated;
GRANT SELECT ON public.sell_item_payments TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT SELECT ON public.pinned_drivers TO authenticated;
GRANT SELECT ON public.sell_item_reports TO authenticated;
GRANT SELECT ON public.post_reports TO authenticated;
GRANT SELECT ON public.account_recovery TO authenticated;
GRANT SELECT ON public.business_profiles TO authenticated;
GRANT SELECT ON public.drivers TO authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT SELECT ON public.whatsapp_verification_codes TO authenticated;

-- Escrita — APENAS authenticated, APENAS nas tabelas necessárias
GRANT INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sell_items TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sell_item_payments TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sell_item_reports TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.user_favorites TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.post_comments TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.post_reactions TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.poll_votes TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.review_likes TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.game_scores TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.pinned_drivers TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.advertisements TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.drivers TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.business_profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.post_reports TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.posts TO authenticated;
GRANT INSERT, DELETE ON public.account_recovery TO authenticated;

-- WhatsApp verification: anon pode inserir (início do fluxo sem login)
GRANT INSERT ON public.whatsapp_verification_codes TO anon, authenticated;

-- Sequences — necessário para INSERT em tabelas com serial/identity
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ── ETAPA 2: FORCE ROW LEVEL SECURITY em todas as tabelas ────
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE 'ALTER TABLE public.' || quote_ident(r.tablename) || ' FORCE ROW LEVEL SECURITY;';
  END LOOP;
END $$;

-- ── ETAPA 3: Restringir policy user_roles ────────────────────
-- Remove policy aberta que expunha lista de admins para anon
DROP POLICY IF EXISTS "Users can view all roles" ON public.user_roles;

-- Cria policy segura: cada usuário vê apenas o próprio role
-- Funções SECURITY DEFINER (get_my_role, has_role) continuam funcionando
CREATE POLICY "Users can view own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Admins podem ver todos os roles (necessário para painel admin)
CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Garantir que admins possam gerenciar roles
CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
