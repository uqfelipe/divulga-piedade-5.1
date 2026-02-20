
-- Conceder leitura pública nas views públicas para os roles do Supabase
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
GRANT SELECT ON public.drivers_public TO anon, authenticated;
