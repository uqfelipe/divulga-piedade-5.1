-- Permitir que o role anon avalie as RLS policies em profiles e user_roles
-- As RLS policies já existentes protegem os dados (ex: "No direct public access" usa USING(false))
-- O GRANT apenas permite que as policies sejam avaliadas em vez de "permission denied" imediato

GRANT SELECT ON public.profiles TO anon;
GRANT SELECT ON public.user_roles TO anon;