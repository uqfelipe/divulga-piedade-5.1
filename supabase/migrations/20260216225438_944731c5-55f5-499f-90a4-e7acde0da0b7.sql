
-- Tabela para códigos de verificação WhatsApp
CREATE TABLE public.whatsapp_verification_codes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone text NOT NULL,
  code text NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '5 minutes'),
  verified boolean NOT NULL DEFAULT false,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.whatsapp_verification_codes ENABLE ROW LEVEL SECURITY;

-- Apenas service_role pode acessar (edge functions usam service role key)
-- Não criar policies permissivas = ninguém exceto service_role acessa

-- Index para buscas por phone
CREATE INDEX idx_whatsapp_codes_phone ON public.whatsapp_verification_codes (phone, created_at DESC);

-- Index para limpeza de códigos expirados
CREATE INDEX idx_whatsapp_codes_expires ON public.whatsapp_verification_codes (expires_at);
