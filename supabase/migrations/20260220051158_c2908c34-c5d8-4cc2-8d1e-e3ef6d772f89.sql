-- ============================================================
-- TRIGGERS updated_at — tabelas que têm a coluna mas sem trigger
-- ============================================================

-- profiles
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- sell_items
CREATE TRIGGER set_updated_at_sell_items
  BEFORE UPDATE ON public.sell_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- sell_item_payments
CREATE TRIGGER set_updated_at_sell_item_payments
  BEFORE UPDATE ON public.sell_item_payments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- game_scores
CREATE TRIGGER set_updated_at_game_scores
  BEFORE UPDATE ON public.game_scores
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- news
CREATE TRIGGER set_updated_at_news
  BEFORE UPDATE ON public.news
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- app_settings
CREATE TRIGGER set_updated_at_app_settings
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- INDEXES de performance — colunas usadas em WHERE/JOIN sem index
-- ============================================================

-- sell_items
CREATE INDEX IF NOT EXISTS idx_sell_items_user_id     ON public.sell_items(user_id);
CREATE INDEX IF NOT EXISTS idx_sell_items_seller_id   ON public.sell_items(seller_id);
CREATE INDEX IF NOT EXISTS idx_sell_items_is_active   ON public.sell_items(is_active);
CREATE INDEX IF NOT EXISTS idx_sell_items_category    ON public.sell_items(category);

-- sell_item_payments
CREATE INDEX IF NOT EXISTS idx_sell_item_payments_user_id ON public.sell_item_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_sell_item_payments_status  ON public.sell_item_payments(status);

-- sell_item_reports
CREATE INDEX IF NOT EXISTS idx_sell_item_reports_sell_item_id ON public.sell_item_reports(sell_item_id);
CREATE INDEX IF NOT EXISTS idx_sell_item_reports_reporter_id  ON public.sell_item_reports(reporter_id);

-- advertisements
CREATE INDEX IF NOT EXISTS idx_advertisements_user_id ON public.advertisements(user_id);
CREATE INDEX IF NOT EXISTS idx_advertisements_active  ON public.advertisements(active);

-- business_profiles
CREATE INDEX IF NOT EXISTS idx_business_profiles_user_id  ON public.business_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_business_profiles_aprovado ON public.business_profiles(aprovado);
CREATE INDEX IF NOT EXISTS idx_business_profiles_slug     ON public.business_profiles(slug);

-- drivers
CREATE INDEX IF NOT EXISTS idx_drivers_user_id    ON public.drivers(user_id);
CREATE INDEX IF NOT EXISTS idx_drivers_available  ON public.drivers(available);

-- notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id    ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read       ON public.notifications(read);

-- profiles
CREATE INDEX IF NOT EXISTS idx_profiles_username   ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_is_hidden  ON public.profiles(is_hidden);
CREATE INDEX IF NOT EXISTS idx_profiles_is_banned  ON public.profiles(is_banned);

-- user_favorites
CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id   ON public.user_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_user_favorites_item_type ON public.user_favorites(item_type);

-- review_likes
CREATE INDEX IF NOT EXISTS idx_review_likes_user_id     ON public.review_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_review_likes_business_id ON public.review_likes(business_id);
CREATE INDEX IF NOT EXISTS idx_review_likes_review_id   ON public.review_likes(review_id);

-- news
CREATE INDEX IF NOT EXISTS idx_news_is_active  ON public.news(is_active);
CREATE INDEX IF NOT EXISTS idx_news_author_id  ON public.news(author_id);
CREATE INDEX IF NOT EXISTS idx_news_slug       ON public.news(slug);

-- pinned_drivers
CREATE INDEX IF NOT EXISTS idx_pinned_drivers_user_id   ON public.pinned_drivers(user_id);
CREATE INDEX IF NOT EXISTS idx_pinned_drivers_driver_id ON public.pinned_drivers(driver_id);