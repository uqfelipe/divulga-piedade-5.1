
-- 1. Adicionar coluna ratings na tabela drivers
ALTER TABLE public.drivers 
ADD COLUMN IF NOT EXISTS ratings jsonb DEFAULT '{"average": 0, "count": 0, "reviews": []}'::jsonb;

-- 2. Recriar view drivers_public para incluir ratings
DROP VIEW IF EXISTS public.drivers_public;
CREATE VIEW public.drivers_public AS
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

-- 3. Criar função RPC add_driver_rating
CREATE OR REPLACE FUNCTION public.add_driver_rating(p_driver_id integer, p_user_id uuid, p_rating integer, p_comment text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_ratings JSONB;
  v_reviews JSONB;
  v_user_name TEXT;
  v_user_avatar TEXT;
  v_review_id TEXT;
  v_total_rating NUMERIC;
  v_count INTEGER;
  v_created_at TIMESTAMPTZ;
BEGIN
  -- Buscar dados do usuário
  SELECT name, avatar_url INTO v_user_name, v_user_avatar
  FROM profiles WHERE id = p_user_id;

  -- Buscar ratings atuais
  SELECT ratings INTO v_ratings
  FROM drivers
  WHERE id = p_driver_id;

  IF v_ratings IS NULL THEN
    v_ratings := '{"average": 0, "count": 0, "reviews": []}'::jsonb;
  END IF;

  v_reviews := COALESCE(v_ratings->'reviews', '[]'::jsonb);
  v_review_id := gen_random_uuid()::text;

  -- Verificar se usuário já avaliou
  IF v_reviews @> jsonb_build_array(jsonb_build_object('user_id', p_user_id)) THEN
    -- Verificar prazo de 48h
    SELECT (review->>'created_at')::timestamptz INTO v_created_at
    FROM jsonb_array_elements(v_reviews) AS review
    WHERE review->>'user_id' = p_user_id::text;

    IF v_created_at < (now() - INTERVAL '48 hours') THEN
      RAISE EXCEPTION 'Prazo para edição expirado. Você só pode editar avaliações até 48 horas após a publicação.';
    END IF;

    -- Atualizar review existente
    v_reviews := (
      SELECT jsonb_agg(
        CASE 
          WHEN review->>'user_id' = p_user_id::text 
          THEN jsonb_build_object(
            'id', review->>'id',
            'user_id', p_user_id,
            'user_name', v_user_name,
            'user_avatar', v_user_avatar,
            'rating', p_rating,
            'comment', p_comment,
            'created_at', review->>'created_at'
          )
          ELSE review
        END
      )
      FROM jsonb_array_elements(v_reviews) AS review
    );
  ELSE
    -- Adicionar nova review
    v_reviews := v_reviews || jsonb_build_array(
      jsonb_build_object(
        'id', v_review_id,
        'user_id', p_user_id,
        'user_name', v_user_name,
        'user_avatar', v_user_avatar,
        'rating', p_rating,
        'comment', p_comment,
        'created_at', now()
      )
    );
  END IF;

  -- Recalcular média
  SELECT 
    AVG((review->>'rating')::integer),
    COUNT(*)
  INTO v_total_rating, v_count
  FROM jsonb_array_elements(v_reviews) AS review;

  v_ratings := jsonb_build_object(
    'average', COALESCE(v_total_rating, 0),
    'count', v_count,
    'reviews', v_reviews
  );

  -- Atualizar driver
  UPDATE drivers 
  SET ratings = v_ratings, rating = COALESCE(v_total_rating, 5)
  WHERE id = p_driver_id;
END;
$$;

-- 4. Criar função RPC delete_driver_rating
CREATE OR REPLACE FUNCTION public.delete_driver_rating(p_driver_id integer, p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_ratings JSONB;
  v_reviews JSONB;
  v_updated_reviews JSONB;
  v_total_rating NUMERIC;
  v_count INTEGER;
BEGIN
  SELECT ratings INTO v_ratings
  FROM drivers
  WHERE id = p_driver_id;

  IF v_ratings IS NULL THEN
    RAISE EXCEPTION 'Motorista não encontrado';
  END IF;

  v_reviews := COALESCE(v_ratings->'reviews', '[]'::jsonb);

  SELECT COALESCE(jsonb_agg(review), '[]'::jsonb)
  INTO v_updated_reviews
  FROM jsonb_array_elements(v_reviews) AS review
  WHERE review->>'user_id' != p_user_id::text;

  SELECT 
    COALESCE(AVG((review->>'rating')::integer), 5),
    COUNT(*)
  INTO v_total_rating, v_count
  FROM jsonb_array_elements(v_updated_reviews) AS review;

  v_ratings := jsonb_build_object(
    'average', CASE WHEN v_count = 0 THEN 0 ELSE v_total_rating END,
    'count', v_count,
    'reviews', v_updated_reviews
  );

  UPDATE drivers 
  SET ratings = v_ratings, rating = CASE WHEN v_count = 0 THEN 5 ELSE v_total_rating END
  WHERE id = p_driver_id;
END;
$$;
