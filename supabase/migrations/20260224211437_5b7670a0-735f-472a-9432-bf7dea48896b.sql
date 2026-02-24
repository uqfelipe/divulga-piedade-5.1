-- Limpar dados órfãos de usuários que já não existem em profiles
-- Executar com cuidado: remove registros cujo user_id/seller_id/author_id/reporter_id não existe em profiles

-- advertisements
DELETE FROM public.advertisements
WHERE user_id IS NOT NULL
  AND user_id NOT IN (SELECT id FROM public.profiles);

-- business_profiles
DELETE FROM public.business_profiles
WHERE user_id IS NOT NULL
  AND user_id NOT IN (SELECT id FROM public.profiles);

-- drivers
DELETE FROM public.drivers
WHERE user_id IS NOT NULL
  AND user_id NOT IN (SELECT id FROM public.profiles);

-- sell_items (user_id)
DELETE FROM public.sell_items
WHERE user_id IS NOT NULL
  AND user_id NOT IN (SELECT id FROM public.profiles);

-- sell_items (seller_id, only if user_id is also orphan or null)
DELETE FROM public.sell_items
WHERE seller_id IS NOT NULL
  AND seller_id NOT IN (SELECT id FROM public.profiles)
  AND (user_id IS NULL OR user_id NOT IN (SELECT id FROM public.profiles));

-- sell_item_payments
DELETE FROM public.sell_item_payments
WHERE user_id NOT IN (SELECT id FROM public.profiles);

-- sell_item_reports
DELETE FROM public.sell_item_reports
WHERE reporter_id IS NOT NULL
  AND reporter_id NOT IN (SELECT id FROM public.profiles);

-- notifications
DELETE FROM public.notifications
WHERE user_id NOT IN (SELECT id FROM public.profiles)
  AND user_id != '00000000-0000-0000-0000-000000000000';

-- user_favorites
DELETE FROM public.user_favorites
WHERE user_id IS NOT NULL
  AND user_id NOT IN (SELECT id FROM public.profiles);

-- pinned_drivers
DELETE FROM public.pinned_drivers
WHERE user_id NOT IN (SELECT id FROM public.profiles);

-- game_scores
DELETE FROM public.game_scores
WHERE user_id NOT IN (SELECT id FROM public.profiles);

-- review_likes
DELETE FROM public.review_likes
WHERE user_id NOT IN (SELECT id FROM public.profiles);

-- account_recovery
DELETE FROM public.account_recovery
WHERE user_id NOT IN (SELECT id FROM public.profiles);

-- user_roles
DELETE FROM public.user_roles
WHERE user_id NOT IN (SELECT id FROM public.profiles);

-- news (author_id)
DELETE FROM public.news
WHERE author_id IS NOT NULL
  AND author_id NOT IN (SELECT id FROM public.profiles);