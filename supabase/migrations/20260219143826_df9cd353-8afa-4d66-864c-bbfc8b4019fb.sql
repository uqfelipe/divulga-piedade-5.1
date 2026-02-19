
DROP VIEW IF EXISTS public.drivers_public;

CREATE VIEW public.drivers_public AS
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
  cover_image,
  rating,
  total_deliveries,
  available,
  working_hours,
  neighborhood,
  city,
  user_id,
  created_at
FROM public.drivers;
