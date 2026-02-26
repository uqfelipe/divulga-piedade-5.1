
CREATE OR REPLACE FUNCTION public.update_driver_profile(
  p_driver_id integer,
  p_name text,
  p_whatsapp text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_avatar_url text DEFAULT NULL,
  p_vehicle_photo text DEFAULT NULL,
  p_cover_image text DEFAULT NULL,
  p_bio text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT can_edit_driver(p_driver_id) AND NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso negado';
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
    user_id = COALESCE(user_id, auth.uid())
  WHERE id = p_driver_id;
END;
$$;
