DROP VIEW IF EXISTS public.drivers_public;

CREATE VIEW public.drivers_public AS
SELECT
  id, name, phone, whatsapp, bio, avatar_url,
  vehicle_type, vehicle_brand, vehicle_model, vehicle_year,
  vehicle_color, vehicle_photo, vehicle_plate,
  cover_image, rating, total_deliveries, available,
  working_hours, neighborhood, city, user_id,
  created_at, ratings
FROM public.drivers;