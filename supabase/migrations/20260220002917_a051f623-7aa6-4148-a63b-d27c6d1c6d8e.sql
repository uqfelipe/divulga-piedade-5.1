
-- Criar função can_edit_driver com SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.can_edit_driver(p_driver_id integer)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.drivers d
    JOIN auth.users u ON u.id = auth.uid()
    WHERE d.id = p_driver_id
      AND (
        d.user_id = auth.uid()
        OR (
          d.acesso_email IS NOT NULL
          AND LOWER(TRIM(d.acesso_email)) = LOWER(TRIM(u.email))
        )
      )
  )
$$;

-- Remover a policy problemática que acessa auth.users diretamente
DROP POLICY IF EXISTS "Users can update driver profile via acesso_email" ON public.drivers;

-- Criar nova policy usando a função segura SECURITY DEFINER
CREATE POLICY "Users can update driver profile via acesso_email"
ON public.drivers
FOR UPDATE
USING (can_edit_driver(id))
WITH CHECK (can_edit_driver(id));
