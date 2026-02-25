
-- Adiciona coluna city (jsonb) para as cidades selecionadas via CityMultiSelect
ALTER TABLE public.business_profiles ADD COLUMN city jsonb NULL;

-- Comentário explicativo
COMMENT ON COLUMN public.business_profiles.city IS 'Cidades de atuação do comércio (array jsonb), ex: ["Piedade de Caratinga", "Caratinga"]';
