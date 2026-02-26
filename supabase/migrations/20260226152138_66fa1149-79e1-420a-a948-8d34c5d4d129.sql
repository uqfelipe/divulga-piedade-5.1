
-- Drop and recreate view to add city column
DROP VIEW IF EXISTS public.business_profiles_public;

CREATE VIEW public.business_profiles_public AS
SELECT 
  business_id, user_id, name, slug, avatar_url, cover_image, category, description,
  phone, whatsapp, website, instagram, facebook, fotos,
  address_street, address_number, address_neighborhood, address_city, address_state, address_zip,
  opening_hours, delivery, takeout, accepts_card, accepts_pix, is_open,
  products, ratings, oculto, city, created_at
FROM business_profiles
WHERE aprovado = true
  AND (oculto IS NULL OR oculto = false)
  AND (data_expirar IS NULL OR data_expirar >= CURRENT_TIMESTAMP);

-- Re-grant SELECT access
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
