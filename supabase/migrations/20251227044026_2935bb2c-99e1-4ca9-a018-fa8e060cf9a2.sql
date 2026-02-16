-- Dropar todas as views dependentes em cascata e recriar com security_invoker

-- Primeiro dropar notifications_with_user (depende de profiles_public)
DROP VIEW IF EXISTS public.notifications_with_user CASCADE;

-- Dropar profiles_public 
DROP VIEW IF EXISTS public.profiles_public CASCADE;

-- Recriar profiles_public com security_invoker
CREATE VIEW public.profiles_public
WITH (security_invoker = true)
AS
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

-- Recriar notifications_with_user com security_invoker (usando profiles diretamente)
CREATE VIEW public.notifications_with_user
WITH (security_invoker = true)
AS
SELECT 
  n.id,
  n.user_id,
  n.title,
  n.message,
  n.type,
  n.action_url,
  n.related_type,
  n.related_id,
  n.read,
  n.can_delete,
  n.todos,
  n.created_at,
  p.name as user_name,
  p.username as user_username,
  p.avatar_url as user_avatar
FROM public.notifications n
LEFT JOIN public.profiles p ON p.id = n.user_id;

-- Comentários
COMMENT ON VIEW public.profiles_public IS 'View pública de perfis - exclui dados sensíveis como CPF, email, endereço';
COMMENT ON VIEW public.notifications_with_user IS 'View de notificações com dados do usuário';