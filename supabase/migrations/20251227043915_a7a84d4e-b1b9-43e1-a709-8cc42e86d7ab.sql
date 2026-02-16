-- Atualizar view drivers_public para excluir dados sensíveis
DROP VIEW IF EXISTS public.drivers_public;

CREATE VIEW public.drivers_public AS
SELECT 
  id,
  name,
  avatar_url,
  bio,
  phone,
  whatsapp,
  vehicle_type,
  vehicle_brand,
  vehicle_model,
  vehicle_year,
  vehicle_color,
  vehicle_photo,
  rating,
  total_deliveries,
  available,
  working_hours,
  city,
  neighborhood,
  user_id,
  created_at
  -- Campos EXCLUÍDOS (sensíveis):
  -- cpf, cnh_photo, street, number, acesso_email, expirado, vehicle_plate
FROM public.drivers
WHERE expirado IS NULL OR expirado::date >= CURRENT_DATE;

-- Atualizar view business_profiles_public para excluir dados sensíveis
DROP VIEW IF EXISTS public.business_profiles_public;

CREATE VIEW public.business_profiles_public AS
SELECT 
  business_id,
  user_id,
  name,
  slug,
  avatar_url,
  cover_image,
  category,
  description,
  phone,
  whatsapp,
  website,
  instagram,
  facebook,
  fotos,
  address_street,
  address_number,
  address_neighborhood,
  address_city,
  address_state,
  address_zip,
  opening_hours,
  delivery,
  takeout,
  accepts_card,
  accepts_pix,
  is_open,
  products,
  ratings,
  oculto,
  created_at
  -- Campos EXCLUÍDOS (sensíveis):
  -- email, acesso_email, valor_assinatura, plano_contratado, data_expirar, payment_history, analytics
FROM public.business_profiles
WHERE (oculto IS NULL OR oculto = false)
  AND (data_expirar IS NULL OR data_expirar >= CURRENT_TIMESTAMP);

-- Adicionar comentários documentando a segurança
COMMENT ON VIEW public.drivers_public IS 'View pública de motoristas - exclui CPF, CNH, endereço completo, placa e dados de acesso';
COMMENT ON VIEW public.business_profiles_public IS 'View pública de negócios - exclui email, dados financeiros, analytics e histórico de pagamentos';