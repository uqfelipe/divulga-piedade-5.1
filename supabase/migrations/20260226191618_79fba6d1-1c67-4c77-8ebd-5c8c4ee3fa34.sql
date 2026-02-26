
-- Drop all existing restrictive policies on news
DROP POLICY IF EXISTS "Admins can do everything on news" ON public.news;
DROP POLICY IF EXISTS "Apenas jornalistas podem criar notícias" ON public.news;
DROP POLICY IF EXISTS "Autores podem atualizar suas notícias" ON public.news;
DROP POLICY IF EXISTS "Autores podem excluir suas notícias" ON public.news;
DROP POLICY IF EXISTS "Moderators can delete any news" ON public.news;
DROP POLICY IF EXISTS "Moderators can update any news" ON public.news;
DROP POLICY IF EXISTS "Notícias ativas são visíveis para todos" ON public.news;

-- Recreate as PERMISSIVE policies
CREATE POLICY "Admins can do everything on news"
ON public.news FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Apenas jornalistas podem criar notícias"
ON public.news FOR INSERT TO authenticated
WITH CHECK (auth.uid() = author_id AND is_user_jornalista(auth.uid()));

CREATE POLICY "Autores podem atualizar suas notícias"
ON public.news FOR UPDATE TO authenticated
USING (auth.uid() = author_id);

CREATE POLICY "Autores podem excluir suas notícias"
ON public.news FOR DELETE TO authenticated
USING (auth.uid() = author_id);

CREATE POLICY "Moderators can delete any news"
ON public.news FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Moderators can update any news"
ON public.news FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Notícias ativas são visíveis para todos"
ON public.news FOR SELECT
USING (is_active = true);
