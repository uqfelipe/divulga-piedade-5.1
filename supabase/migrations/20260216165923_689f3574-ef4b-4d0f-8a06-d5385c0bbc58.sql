CREATE POLICY "Users can delete their own pending payments"
ON public.sell_item_payments
FOR DELETE
USING (auth.uid() = user_id AND status = 'pending');