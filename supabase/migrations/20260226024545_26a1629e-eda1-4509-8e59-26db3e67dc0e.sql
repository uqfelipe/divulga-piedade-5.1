
CREATE OR REPLACE FUNCTION public.toggle_driver_availability(p_driver_id integer, p_available boolean)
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
  SET available = p_available
  WHERE id = p_driver_id;
END;
$$;
