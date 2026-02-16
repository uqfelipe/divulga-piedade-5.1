-- Adicionar política de leitura pública para perfis não ocultos
CREATE POLICY "Public profiles are viewable by everyone"
ON public.profiles
FOR SELECT
USING (is_hidden = false OR is_hidden IS NULL);