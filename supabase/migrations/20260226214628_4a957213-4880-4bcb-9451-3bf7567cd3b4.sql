
-- Drop ALL existing policies on news table
DROP POLICY IF EXISTS "Admins can do everything on news" ON public.news;
DROP POLICY IF EXISTS "Apenas jornalistas podem criar notícias" ON public.news;
DROP POLICY IF EXISTS "Autores podem atualizar suas notícias" ON public.news;
DROP POLICY IF EXISTS "Autores podem excluir suas notícias" ON public.news;
DROP POLICY IF EXISTS "Moderators can delete any news" ON public.news;
DROP POLICY IF EXISTS "Moderators can update any news" ON public.news;
DROP POLICY IF EXISTS "Notícias ativas são visíveis para todos" ON public.news;

-- Recreate ALL as PERMISSIVE (default)
CREATE POLICY "news_admin_all"
ON public.news FOR ALL TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "news_moderator_select"
ON public.news FOR SELECT TO authenticated
USING (is_admin_or_moderator(auth.uid()));

CREATE POLICY "news_moderator_update"
ON public.news FOR UPDATE TO authenticated
USING (is_admin_or_moderator(auth.uid()));

CREATE POLICY "news_moderator_delete"
ON public.news FOR DELETE TO authenticated
USING (is_admin_or_moderator(auth.uid()));

CREATE POLICY "news_journalist_insert"
ON public.news FOR INSERT TO authenticated
WITH CHECK (auth.uid() = author_id AND is_user_jornalista(auth.uid()));

CREATE POLICY "news_author_update"
ON public.news FOR UPDATE TO authenticated
USING (auth.uid() = author_id);

CREATE POLICY "news_author_delete"
ON public.news FOR DELETE TO authenticated
USING (auth.uid() = author_id);

CREATE POLICY "news_public_select"
ON public.news FOR SELECT
USING (is_active = true);
