-- Recriar view drivers_public como SECURITY DEFINER (comportamento original)
-- para que usuários anônimos possam ler dados públicos dos motoristas
DROP VIEW IF EXISTS public.drivers_public;

CREATE VIEW public.drivers_public AS
SELECT
  id, name, avatar_url, bio, phone, whatsapp,
  vehicle_type, vehicle_brand, vehicle_model, vehicle_color,
  vehicle_plate, vehicle_photo, vehicle_year,
  rating, ratings, total_deliveries,
  available, working_hours,
  city, neighborhood, cover_image,
  user_id, created_at
FROM drivers
WHERE (expirado IS NULL OR expirado = '');