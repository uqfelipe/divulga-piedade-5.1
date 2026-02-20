-- Migração A: Restringir leitura pública direta da tabela profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

CREATE POLICY "No direct public access to profiles"
  ON public.profiles FOR SELECT
  USING (false);

-- Migração B: Restringir leitura pública direta da tabela drivers
DROP POLICY IF EXISTS "Drivers are viewable by everyone" ON public.drivers;

CREATE POLICY "No direct public access to drivers"
  ON public.drivers FOR SELECT
  USING (false);

-- Migração C: Restringir leitura pública direta da tabela business_profiles
DROP POLICY IF EXISTS "Public can view non-hidden businesses limited" ON public.business_profiles;

CREATE POLICY "No direct public access to business_profiles"
  ON public.business_profiles FOR SELECT
  USING (false);

-- Migração D: Adicionar política explícita na tabela whatsapp_verification_codes
-- (já bloqueada por ter RLS sem políticas, mas tornamos explícito)
CREATE POLICY "Only service role can access verification codes"
  ON public.whatsapp_verification_codes FOR ALL
  USING (false)
  WITH CHECK (false);