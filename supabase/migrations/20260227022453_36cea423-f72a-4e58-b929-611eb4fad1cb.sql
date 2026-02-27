-- Recriar view sem a coluna expirado
CREATE OR REPLACE VIEW public.drivers_public AS
SELECT id,
    name,
    avatar_url,
    bio,
    phone,
    whatsapp,
    vehicle_type,
    vehicle_brand,
    vehicle_model,
    vehicle_color,
    vehicle_plate,
    vehicle_photo,
    vehicle_year,
    rating,
    ratings,
    total_deliveries,
    available,
    working_hours,
    city,
    neighborhood,
    cover_image,
    user_id,
    created_at
FROM drivers;

-- Agora remover a coluna
ALTER TABLE public.drivers DROP COLUMN expirado;

-- Atualizar comentário da tabela
COMMENT ON TABLE public.drivers IS 'Armazena os dados dos motoristas cadastrados. Utilizada nas telas de listagem e perfil de motoristas. Relacionada com pinned_drivers (1:N).';