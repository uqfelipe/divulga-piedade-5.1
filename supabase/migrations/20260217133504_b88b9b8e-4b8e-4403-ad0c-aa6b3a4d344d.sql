
CREATE OR REPLACE FUNCTION public.delete_business_rating(p_business_id integer, p_user_id uuid)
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
  -- Get current ratings
  SELECT ratings INTO v_ratings
  FROM business_profiles
  WHERE business_id = p_business_id;

  IF v_ratings IS NULL THEN
    RAISE EXCEPTION 'Negócio não encontrado';
  END IF;

  v_reviews := COALESCE(v_ratings->'reviews', '[]'::jsonb);

  -- Remove the user's review
  SELECT COALESCE(jsonb_agg(review), '[]'::jsonb)
  INTO v_updated_reviews
  FROM jsonb_array_elements(v_reviews) AS review
  WHERE review->>'user_id' != p_user_id::text;

  -- Recalculate average and count
  SELECT 
    COALESCE(AVG((review->>'rating')::integer), 0),
    COUNT(*)
  INTO v_total_rating, v_count
  FROM jsonb_array_elements(v_updated_reviews) AS review;

  -- Update ratings
  v_ratings := jsonb_build_object(
    'average', v_total_rating,
    'count', v_count,
    'reviews', v_updated_reviews
  );

  UPDATE business_profiles 
  SET ratings = v_ratings 
  WHERE business_id = p_business_id;
END;
$$;
