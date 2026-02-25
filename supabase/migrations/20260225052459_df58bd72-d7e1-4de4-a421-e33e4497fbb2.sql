
-- 1. Drop dependent view
DROP VIEW IF EXISTS public.profiles_public CASCADE;

-- 2. Add temp jsonb column
ALTER TABLE public.profiles ADD COLUMN city_new jsonb;

-- 3. Migrate data
UPDATE public.profiles 
SET city_new = CASE
  WHEN city IS NULL THEN NULL
  WHEN city LIKE '[%' THEN city::jsonb
  ELSE to_jsonb(string_to_array(city, ','))
END;

-- 4. Swap columns
ALTER TABLE public.profiles DROP COLUMN city;
ALTER TABLE public.profiles RENAME COLUMN city_new TO city;

-- 5. Recreate view
CREATE OR REPLACE VIEW public.profiles_public WITH (security_invoker = true) AS
SELECT 
  id, name, username, avatar_url, cover_url, bio, 
  city, neighborhood, funcao_user, created_at, is_hidden, is_verified
FROM profiles
WHERE is_hidden = false AND (is_banned IS NULL OR is_banned = false);

-- 6. Update function
CREATE OR REPLACE FUNCTION public.fetch_public_profiles()
 RETURNS TABLE(id uuid, name text, username text, avatar_url text, cover_url text, bio text, city jsonb, neighborhood text, funcao_user text, created_at timestamp with time zone, is_hidden boolean, is_verified boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id, p.name, p.username, p.avatar_url, p.cover_url, p.bio, 
    p.city, p.neighborhood, p.funcao_user, p.created_at, p.is_hidden, p.is_verified
  FROM profiles p
  WHERE p.is_hidden = false;
END;
$function$;
