-- Migração 3: Indexes faltantes + Foreign Keys entre tabelas públicas

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_contacts_category_id ON public.contacts(category_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

-- FOREIGN KEYS (apenas entre tabelas públicas, sem FK para auth.users)
-- pinned_drivers.driver_id -> drivers.id
DO $$ BEGIN
  ALTER TABLE public.pinned_drivers 
    ADD CONSTRAINT fk_pinned_drivers_driver_id 
    FOREIGN KEY (driver_id) REFERENCES public.drivers(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- contacts.category_id -> contact_categories.id
DO $$ BEGIN
  ALTER TABLE public.contacts 
    ADD CONSTRAINT fk_contacts_category_id 
    FOREIGN KEY (category_id) REFERENCES public.contact_categories(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- sell_item_reports.sell_item_id -> sell_items.id (já existe via sell_item_reports_sell_item_id_fkey, reconfirmar)
-- Não duplicar, apenas verificar