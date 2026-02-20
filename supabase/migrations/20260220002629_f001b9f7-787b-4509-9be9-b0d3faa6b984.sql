
CREATE POLICY "Users can update driver profile via acesso_email"
ON public.drivers
FOR UPDATE
USING (
  acesso_email IS NOT NULL AND
  acesso_email = (SELECT email FROM auth.users WHERE id = auth.uid())
)
WITH CHECK (
  acesso_email IS NOT NULL AND
  acesso_email = (SELECT email FROM auth.users WHERE id = auth.uid())
);
