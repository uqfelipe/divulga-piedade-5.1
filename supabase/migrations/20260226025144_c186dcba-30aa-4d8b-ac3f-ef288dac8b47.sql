
DROP FUNCTION IF EXISTS public.get_driver_edit_data(integer);
DROP FUNCTION IF EXISTS public.update_driver_profile(integer, text, text, text, text, text, text, text);

CREATE FUNCTION public.get_driver_edit_data(p_driver_id integer)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

CREATE FUNCTION public.update_driver_profile(
  p_driver_id integer,
  p_name text,
  p_whatsapp text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_avatar_url text DEFAULT NULL,
  p_vehicle_photo text DEFAULT NULL,
  p_cover_image text DEFAULT NULL,
  p_bio text DEFAULT NULL,
  p_city text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;
