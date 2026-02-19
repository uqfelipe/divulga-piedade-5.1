-- Adicionar coluna aprovado
ALTER TABLE business_profiles ADD COLUMN aprovado boolean NOT NULL DEFAULT false;

-- Aprovar todos os comércios existentes para não quebrar nada
UPDATE business_profiles SET aprovado = true;

-- Recriar a view pública com o filtro de aprovação
DROP VIEW IF EXISTS public.business_profiles_public CASCADE;

CREATE VIEW public.business_profiles_public
WITH (security_invoker = true) AS
SELECT business_id,
    user_id,
    name,
    slug,
    avatar_url,
    cover_image,
    category,
    description,
    phone,
    whatsapp,
    website,
    instagram,
    facebook,
    fotos,
    address_street,
    address_number,
    address_neighborhood,
    address_city,
    address_state,
    address_zip,
    opening_hours,
    delivery,
    takeout,
    accepts_card,
    accepts_pix,
    is_open,
    products,
    ratings,
    oculto,
    created_at
   FROM business_profiles
  WHERE (oculto IS NULL OR oculto = false)
    AND (data_expirar IS NULL OR data_expirar >= CURRENT_TIMESTAMP)
    AND aprovado = true;