CREATE OR REPLACE FUNCTION public.can_edit_driver(p_driver_id integer)
  RETURNS boolean
  LANGUAGE sql
  STABLE SECURITY DEFINER
  SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.drivers d
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE d.id = p_driver_id
      AND (
        d.user_id = auth.uid()
        OR (
          d.acesso_email IS NOT NULL
          AND p.email IS NOT NULL
          AND LOWER(TRIM(d.acesso_email)) = LOWER(TRIM(p.email))
        )
      )
  )
$$;