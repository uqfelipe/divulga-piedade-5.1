-- Recriar drivers_public e business_profiles_public com security_invoker

DROP VIEW IF EXISTS public.drivers_public CASCADE;

CREATE VIEW public.drivers_public
WITH (security_invoker = true)
AS
SELECT 
  id,
  name,
  avatar_url,
  bio,
  phone,
  whatsapp,
  vehicle_type,
  vehicle_brand,
  vehicle_model,
  vehicle_year,
  vehicle_color,
  vehicle_photo,
  rating,
  total_deliveries,
  available,
  working_hours,
  city,
  neighborhood,
  user_id,
  created_at
FROM public.drivers
WHERE expirado IS NULL OR expirado::date >= CURRENT_DATE;

DROP VIEW IF EXISTS public.business_profiles_public CASCADE;

CREATE VIEW public.business_profiles_public
WITH (security_invoker = true)
AS
SELECT 
  business_id,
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
FROM public.business_profiles
WHERE (oculto IS NULL OR oculto = false)
  AND (data_expirar IS NULL OR data_expirar >= CURRENT_TIMESTAMP);

COMMENT ON VIEW public.drivers_public IS 'View pública de motoristas - exclui CPF, CNH, endereço completo, placa e dados de acesso';
COMMENT ON VIEW public.business_profiles_public IS 'View pública de negócios - exclui email, dados financeiros, analytics e histórico de pagamentos';