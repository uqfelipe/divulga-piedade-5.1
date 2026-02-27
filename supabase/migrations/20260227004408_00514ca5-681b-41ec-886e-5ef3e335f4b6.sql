-- Migração 2: Adicionar updated_at nas tabelas que faltam + triggers

-- 1. Garantir que a função handle_updated_at existe
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = 'public';

-- 2. Adicionar coluna updated_at nas tabelas que faltam
ALTER TABLE public.advertisements ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.bus_schedules ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.business_profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.drivers ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.contact_categories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.contacts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.pharmacy_shifts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.subscription_plans ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Preencher updated_at com created_at onde possível
UPDATE public.advertisements SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;
UPDATE public.bus_schedules SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;
UPDATE public.business_profiles SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;
UPDATE public.drivers SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;
UPDATE public.contact_categories SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;
UPDATE public.contacts SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;
UPDATE public.pharmacy_shifts SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;
UPDATE public.subscription_plans SET updated_at = COALESCE(created_at, NOW()) WHERE updated_at IS NULL;

-- 4. Aplicar triggers em TODAS as tabelas que têm updated_at
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN 
    SELECT t.table_name 
    FROM information_schema.tables t
    JOIN information_schema.columns c 
      ON t.table_name = c.table_name AND c.column_name = 'updated_at' AND c.table_schema = 'public'
    WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
  LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS set_updated_at ON public.%I;
       CREATE TRIGGER set_updated_at
       BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();',
      r.table_name, r.table_name
    );
  END LOOP;
END $$;