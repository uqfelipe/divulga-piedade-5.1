-- ============================================================
-- MIGRAÇÃO 1: LIMPEZA — Dados mockados e tabelas sem uso
-- ============================================================

-- FASE 1A: Remover dados mockados de account_recovery
DELETE FROM public.account_recovery 
WHERE id IN (
  '8921e006-5d71-4b7b-8f4a-1c2d3e4f5a6b',
  '27ddfc49-1a2b-3c4d-5e6f-7a8b9c0d1e2f',
  'cb09d054-abcd-ef01-2345-6789abcdef01',
  'a6dc24c8-1234-5678-90ab-cdef01234567',
  '07781d86-fedc-ba98-7654-3210fedcba98',
  'e96b08e6-9876-5432-10fe-dcba98765432'
) OR email LIKE '%@bwmyga.com'
  OR email LIKE '%@yzcalo.com'
  OR email LIKE '%@cmhvzylmfc.com'
  OR email LIKE '%@mrotzis.com'
  OR email LIKE '%@mkzaso.com';

-- FASE 1B: Remover sell_item de teste
DELETE FROM public.sell_items 
WHERE id = 'b127d5a4-330c-42fd-8714-b0176dfdb650';

-- FASE 1C: Remover tabelas de posts/feed social (sem uso no frontend)
-- Remover dependências primeiro
DROP TABLE IF EXISTS public.post_reports CASCADE;
DROP TABLE IF EXISTS public.post_comments CASCADE;
DROP TABLE IF EXISTS public.post_reactions CASCADE;
DROP TABLE IF EXISTS public.poll_votes CASCADE;
DROP TABLE IF EXISTS public.posts CASCADE;

-- ============================================================
-- MIGRAÇÃO 2: TRIGGERS de updated_at
-- ============================================================

-- Garantir que a função existe (já existe, mas por segurança)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger: profiles
DROP TRIGGER IF EXISTS set_updated_at ON public.profiles;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: sell_items
DROP TRIGGER IF EXISTS set_updated_at ON public.sell_items;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.sell_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: sell_item_payments
DROP TRIGGER IF EXISTS set_updated_at ON public.sell_item_payments;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.sell_item_payments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: game_scores
DROP TRIGGER IF EXISTS set_updated_at ON public.game_scores;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.game_scores
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: news
DROP TRIGGER IF EXISTS set_updated_at ON public.news;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.news
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: app_settings
DROP TRIGGER IF EXISTS set_updated_at ON public.app_settings;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- MIGRAÇÃO 3: INDEXES de performance
-- ============================================================

-- sell_items — consultas por vendedor
CREATE INDEX IF NOT EXISTS idx_sell_items_user_id 
  ON public.sell_items(user_id);
CREATE INDEX IF NOT EXISTS idx_sell_items_seller_id 
  ON public.sell_items(seller_id);
CREATE INDEX IF NOT EXISTS idx_sell_items_is_active 
  ON public.sell_items(is_active);

-- sell_item_payments — consultas por usuário
CREATE INDEX IF NOT EXISTS idx_sell_item_payments_user_id 
  ON public.sell_item_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_sell_item_payments_status 
  ON public.sell_item_payments(status);

-- sell_item_reports — denúncias
CREATE INDEX IF NOT EXISTS idx_sell_item_reports_sell_item_id 
  ON public.sell_item_reports(sell_item_id);
CREATE INDEX IF NOT EXISTS idx_sell_item_reports_reporter_id 
  ON public.sell_item_reports(reporter_id);

-- advertisements — consultas por anunciante
CREATE INDEX IF NOT EXISTS idx_advertisements_user_id 
  ON public.advertisements(user_id);

-- business_profiles — consultas por dono
CREATE INDEX IF NOT EXISTS idx_business_profiles_user_id 
  ON public.business_profiles(user_id);

-- drivers — consultas por usuário
CREATE INDEX IF NOT EXISTS idx_drivers_user_id 
  ON public.drivers(user_id);

-- notifications — consultas por usuário
CREATE INDEX IF NOT EXISTS idx_notifications_user_id 
  ON public.notifications(user_id);

-- user_favorites — consultas por usuário
CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id 
  ON public.user_favorites(user_id);

-- news — consultas por status e author
CREATE INDEX IF NOT EXISTS idx_news_is_active 
  ON public.news(is_active);
CREATE INDEX IF NOT EXISTS idx_news_author_id 
  ON public.news(author_id);