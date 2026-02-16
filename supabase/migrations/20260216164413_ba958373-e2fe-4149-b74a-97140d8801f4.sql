
-- Table to track sell item payments
CREATE TABLE public.sell_item_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  sell_item_data JSONB NOT NULL, -- stores the sell item data until payment is confirmed
  amount NUMERIC NOT NULL,
  transaction_id TEXT, -- MisticPay transaction ID
  internal_transaction_id TEXT, -- our internal ID sent to MisticPay
  status TEXT NOT NULL DEFAULT 'pending', -- pending, completed, failed, expired
  qr_code_base64 TEXT,
  qr_code_url TEXT,
  copy_paste TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  paid_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.sell_item_payments ENABLE ROW LEVEL SECURITY;

-- Users can view their own payments
CREATE POLICY "Users can view their own payments"
  ON public.sell_item_payments
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own payments
CREATE POLICY "Users can insert their own payments"
  ON public.sell_item_payments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending payments
CREATE POLICY "Users can update their own payments"
  ON public.sell_item_payments
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Admins can do everything
CREATE POLICY "Admins can do everything on sell_item_payments"
  ON public.sell_item_payments
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Service role needs to update via webhook (handled by service_role key bypassing RLS)

-- Trigger for updated_at
CREATE TRIGGER update_sell_item_payments_updated_at
  BEFORE UPDATE ON public.sell_item_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
