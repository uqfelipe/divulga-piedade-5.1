-- Adiciona política de DELETE para admins na tabela sell_item_reports
CREATE POLICY "Admins can delete sell item reports"
ON public.sell_item_reports
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));