-- Drop and recreate fetch_public_profiles with new return type
DROP FUNCTION IF EXISTS public.fetch_public_profiles();

CREATE OR REPLACE FUNCTION public.fetch_public_profiles()
RETURNS TABLE(id uuid, name text, username text, avatar_url text, cover_url text, bio text, city jsonb, neighborhood text, funcao_user text, created_at timestamp with time zone, is_hidden boolean, is_verified boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id, p.name, p.username, p.avatar_url, p.cover_url, p.bio, 
    p.city, p.neighborhood, p.funcao_user, p.created_at, p.is_hidden, p.is_verified
  FROM profiles p
  WHERE p.is_hidden = false;
END;
$$;