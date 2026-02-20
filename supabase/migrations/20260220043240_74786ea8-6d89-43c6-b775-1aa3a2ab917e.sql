
-- As views com security_invoker=on não funcionam quando a tabela base tem USING (false),
-- pois o role anon não consegue acessar a tabela base.
-- A solução correta é remover o security_invoker (usar SECURITY DEFINER implícito do Postgres)
-- e garantir que os GRANTs estejam aplicados nas views.

-- Recriar profiles_public sem security_invoker (SECURITY DEFINER por padrão)
-- A view em si filtra os dados adequadamente (is_hidden = false)
CREATE OR REPLACE VIEW public.profiles_public AS
  SELECT 
    id,
    name,
    username,
    avatar_url,
    cover_url,
    bio,
    city,
    neighborhood,
    funcao_user,
    created_at,
    is_hidden,
    is_verified
  FROM public.profiles
  WHERE is_hidden = false;

-- Recriar business_profiles_public sem security_invoker
CREATE OR REPLACE VIEW public.business_profiles_public AS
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
  FROM public.business_profiles
  WHERE (oculto IS NULL OR oculto = false)
    AND (data_expirar IS NULL OR data_expirar >= CURRENT_TIMESTAMP)
    AND aprovado = true;

-- Recriar drivers_public sem security_invoker
CREATE OR REPLACE VIEW public.drivers_public AS
  SELECT
    id,
    name,
    phone,
    whatsapp,
    bio,
    avatar_url,
    vehicle_type,
    vehicle_brand,
    vehicle_model,
    vehicle_year,
    vehicle_color,
    vehicle_photo,
    vehicle_plate,
    cover_image,
    rating,
    total_deliveries,
    available,
    working_hours,
    neighborhood,
    city,
    user_id,
    created_at,
    ratings
  FROM public.drivers;

-- Aplicar GRANTs nas views para os roles do PostgREST
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
GRANT SELECT ON public.drivers_public TO anon, authenticated;
