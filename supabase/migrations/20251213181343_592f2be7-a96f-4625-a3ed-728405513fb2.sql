-- =====================================================
-- Security Fix: Protect PII in profiles table
-- =====================================================

-- 1. Drop the overly permissive policy that exposes all columns to public
DROP POLICY IF EXISTS "Public can view non-hidden profiles limited" ON public.profiles;

-- 2. Drop views with CASCADE (will drop notifications_with_user too)
DROP VIEW IF EXISTS public.profiles_public CASCADE;

-- 3. Create a SECURITY DEFINER function to fetch public profile data
CREATE OR REPLACE FUNCTION public.fetch_public_profiles()
RETURNS TABLE (
  id uuid,
  name text,
  username text,
  avatar_url text,
  cover_url text,
  bio text,
  city text,
  neighborhood text,
  funcao_user text,
  created_at timestamptz,
  is_hidden boolean,
  is_verified boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.username,
    p.avatar_url,
    p.cover_url,
    p.bio,
    p.city,
    p.neighborhood,
    p.funcao_user,
    p.created_at,
    p.is_hidden,
    p.is_verified
  FROM profiles p
  WHERE p.is_hidden = false;
END;
$$;

-- 4. Recreate the profiles_public view using the SECURITY DEFINER function
CREATE OR REPLACE VIEW public.profiles_public AS
SELECT * FROM public.fetch_public_profiles();

-- 5. Recreate notifications_with_user view that depends on profiles_public
CREATE OR REPLACE VIEW public.notifications_with_user AS
SELECT 
  n.id,
  n.user_id,
  n.title,
  n.message,
  n.type,
  n.read,
  n.action_url,
  n.related_type,
  n.related_id,
  n.created_at,
  n.can_delete,
  n.todos,
  p.name as user_name,
  p.username as user_username,
  p.avatar_url as user_avatar
FROM notifications n
LEFT JOIN profiles_public p ON n.user_id = p.id;

-- 6. Grant access to the views
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.notifications_with_user TO anon, authenticated;