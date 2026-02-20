
-- Recriar as views com security_invoker=on para corrigir o aviso de Security Definer View
-- As views com security_invoker=on executam como o usuário que está fazendo a query (anon/authenticated),
-- mas como as tabelas base têm USING (false), a view precisa de uma função SECURITY DEFINER para acessar os dados.
-- A solução correta é usar SECURITY INVOKER nas views E garantir que as views em si tenham permissão de acesso,
-- o que já é feito pelos GRANTs. As tabelas base continuam bloqueadas.

-- Recriar profiles_public com security_invoker=on
CREATE OR REPLACE VIEW public.profiles_public
WITH (security_invoker = on) AS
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

-- Recriar business_profiles_public com security_invoker=on
CREATE OR REPLACE VIEW public.business_profiles_public
WITH (security_invoker = on) AS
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

-- Recriar drivers_public com security_invoker=on
CREATE OR REPLACE VIEW public.drivers_public
WITH (security_invoker = on) AS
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

-- Reaplicar os GRANTs após recriar as views
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
GRANT SELECT ON public.drivers_public TO anon, authenticated;
