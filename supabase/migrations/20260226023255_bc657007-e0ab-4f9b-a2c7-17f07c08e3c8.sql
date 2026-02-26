-- Add admin role to caratynga@gmail.com (already has profile)
INSERT INTO public.user_roles (user_id, role)
VALUES ('d45df37e-52f7-476c-a36e-91f554e9e4cc', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Create trigger to auto-assign admin to specific emails on profile creation
CREATE OR REPLACE FUNCTION public.auto_assign_admin_on_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF LOWER(NEW.email) IN ('caratynga@gmail.com', 'piedadedivulga@gmail.com', 'uqfelipe@gmail.com') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Attach trigger to profiles table
DROP TRIGGER IF EXISTS trg_auto_assign_admin ON public.profiles;
CREATE TRIGGER trg_auto_assign_admin
AFTER INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.auto_assign_admin_on_signup();
