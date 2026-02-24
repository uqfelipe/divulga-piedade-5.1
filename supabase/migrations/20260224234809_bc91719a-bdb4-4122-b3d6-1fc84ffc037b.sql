
-- Add tracking columns for hybrid auth
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS sign_up_method text DEFAULT 'email',
  ADD COLUMN IF NOT EXISTS linked_providers jsonb DEFAULT '[]'::jsonb;

-- Update handle_new_user trigger to set sign_up_method from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (
    id, 
    name, 
    email, 
    username,
    avatar_url,
    whatsapp,
    sign_up_method
  )
  VALUES (
    new.id,
    COALESCE(
      NULLIF(TRIM(new.raw_user_meta_data->>'name'), ''),
      NULLIF(TRIM(new.raw_user_meta_data->>'full_name'), ''),
      SPLIT_PART(new.email, '@', 1),
      'Usuário'
    ),
    new.email,
    LOWER(REGEXP_REPLACE(SPLIT_PART(new.email, '@', 1), '[^a-z0-9._]', '', 'g')),
    NULLIF(TRIM(COALESCE(new.raw_user_meta_data->>'avatar_url', '')), ''),
    NULLIF(TRIM(new.raw_user_meta_data->>'whatsapp'), ''),
    COALESCE(
      NULLIF(TRIM(new.raw_user_meta_data->>'sign_up_method'), ''),
      'email'
    )
  )
  ON CONFLICT (id) DO UPDATE
  SET
    name = COALESCE(
      NULLIF(TRIM(EXCLUDED.name), ''),
      profiles.name
    ),
    email = COALESCE(EXCLUDED.email, profiles.email),
    avatar_url = CASE 
      WHEN profiles.avatar_url IS NULL AND EXCLUDED.avatar_url IS NOT NULL 
      THEN EXCLUDED.avatar_url 
      ELSE profiles.avatar_url 
    END,
    whatsapp = CASE 
      WHEN profiles.whatsapp IS NULL AND EXCLUDED.whatsapp IS NOT NULL 
      THEN EXCLUDED.whatsapp 
      ELSE profiles.whatsapp 
    END;
  RETURN new;
END;
$function$;
