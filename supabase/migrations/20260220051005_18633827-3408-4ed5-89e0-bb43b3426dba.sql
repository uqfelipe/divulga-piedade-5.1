-- Permitir que qualquer pessoa (anon/authenticated) veja os roles admin e moderator
-- Isso é necessário para exibir os badges de admin/moderador nos cards de usuário
-- Não expõe dados sensíveis: apenas mostra que um usuário é admin ou moderador (informação pública de moderação)
CREATE POLICY "Public can view admin and moderator roles"
ON public.user_roles
FOR SELECT
USING (role IN ('admin', 'moderator'));