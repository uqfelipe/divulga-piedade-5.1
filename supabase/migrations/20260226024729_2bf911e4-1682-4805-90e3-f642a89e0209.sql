
CREATE OR REPLACE FUNCTION public.get_driver_edit_data(p_driver_id integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  result jsonb;
BEGIN
  IF NOT can_edit_driver(p_driver_id) AND NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT jsonb_build_object(
    'id', d.id,
    'name', d.name,
    'whatsapp', d.whatsapp,
    'phone', d.phone,
    'avatar_url', d.avatar_url,
    'vehicle_photo', d.vehicle_photo,
    'cover_image', d.cover_image,
    'bio', d.bio,
    'user_id', d.user_id
  ) INTO result
  FROM drivers d
  WHERE d.id = p_driver_id;

  IF result IS NULL THEN
    RAISE EXCEPTION 'Motorista não encontrado';
  END IF;

  RETURN result;
END;
$$;
