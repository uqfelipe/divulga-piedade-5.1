-- 1. Dropar view que depende da coluna city
DROP VIEW IF EXISTS public.drivers_public;

-- 2. Converter coluna city de text para jsonb
ALTER TABLE drivers
  ALTER COLUMN city TYPE jsonb
  USING CASE
    WHEN city IS NULL THEN NULL
    WHEN city = '' THEN NULL
    ELSE to_jsonb(ARRAY[city])
  END;

-- 3. Recriar a view drivers_public
CREATE OR REPLACE VIEW public.drivers_public
WITH (security_invoker = on) AS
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

-- 4. Atualizar função update_driver_profile para aceitar jsonb
CREATE OR REPLACE FUNCTION public.update_driver_profile(
  p_driver_id integer,
  p_name text,
  p_whatsapp text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_avatar_url text DEFAULT NULL,
  p_vehicle_photo text DEFAULT NULL,
  p_cover_image text DEFAULT NULL,
  p_bio text DEFAULT NULL,
  p_city jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT can_edit_driver(p_driver_id) THEN
    RAISE EXCEPTION 'Sem permissão para editar este motorista';
  END IF;

  UPDATE drivers
  SET
    name = p_name,
    whatsapp = p_whatsapp,
    phone = p_phone,
    avatar_url = p_avatar_url,
    vehicle_photo = p_vehicle_photo,
    cover_image = p_cover_image,
    bio = p_bio,
    city = p_city,
    user_id = COALESCE(user_id, auth.uid())
  WHERE id = p_driver_id;
END;
$function$;

-- 5. Atualizar função get_driver_edit_data
CREATE OR REPLACE FUNCTION public.get_driver_edit_data(p_driver_id integer)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  result json;
BEGIN
  IF NOT can_edit_driver(p_driver_id) THEN
    RAISE EXCEPTION 'Sem permissão para editar este motorista';
  END IF;

  SELECT json_build_object(
    'id', d.id,
    'user_id', d.user_id,
    'name', d.name,
    'whatsapp', d.whatsapp,
    'phone', d.phone,
    'avatar_url', d.avatar_url,
    'vehicle_photo', d.vehicle_photo,
    'cover_image', d.cover_image,
    'bio', d.bio,
    'city', d.city
  ) INTO result
  FROM drivers d
  WHERE d.id = p_driver_id;

  RETURN result;
END;
$function$;

COMMENT ON COLUMN drivers.city IS 'Cidades de atuação do motorista (jsonb array, ex: ["Piedade de Caratinga", "Caratinga"])';