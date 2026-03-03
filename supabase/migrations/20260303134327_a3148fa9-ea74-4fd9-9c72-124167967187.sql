
-- Add target_info column to notifications
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS target_info jsonb DEFAULT NULL;

COMMENT ON COLUMN public.notifications.target_info IS 'Metadados de segmentação: modo (all/city/users), cidades ou nomes de usuários';

-- Create RPC function for targeted notifications
CREATE OR REPLACE FUNCTION public.send_targeted_notification(
  p_title text,
  p_message text,
  p_type text DEFAULT 'info',
  p_action_url text DEFAULT NULL,
  p_mode text DEFAULT 'all',
  p_cities jsonb DEFAULT NULL,
  p_user_ids uuid[] DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_count integer := 0;
  v_target_info jsonb;
  v_user_id uuid;
  v_city text;
BEGIN
  -- Only admins can send
  IF NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem enviar notificações';
  END IF;

  IF p_mode = 'all' THEN
    v_target_info := jsonb_build_object('mode', 'all');
    
    INSERT INTO notifications (user_id, title, message, type, action_url, todos, can_delete, read, target_info)
    VALUES ('00000000-0000-0000-0000-000000000000'::uuid, p_title, p_message, p_type, p_action_url, true, false, false, v_target_info);
    
    v_count := 1;

  ELSIF p_mode = 'city' THEN
    IF p_cities IS NULL OR jsonb_array_length(p_cities) = 0 THEN
      RAISE EXCEPTION 'Nenhuma cidade selecionada';
    END IF;

    v_target_info := jsonb_build_object('mode', 'city', 'cities', p_cities);

    -- Find users whose city array intersects with selected cities
    FOR v_user_id IN
      SELECT p.id
      FROM profiles p
      WHERE p.city IS NOT NULL
        AND EXISTS (
          SELECT 1
          FROM jsonb_array_elements_text(p.city) AS user_city
          WHERE user_city IN (SELECT jsonb_array_elements_text(p_cities))
        )
        AND COALESCE(p.is_banned, false) = false
    LOOP
      INSERT INTO notifications (user_id, title, message, type, action_url, todos, can_delete, read, target_info)
      VALUES (v_user_id, p_title, p_message, p_type, p_action_url, false, true, false, v_target_info);
      v_count := v_count + 1;
    END LOOP;

  ELSIF p_mode = 'users' THEN
    IF p_user_ids IS NULL OR array_length(p_user_ids, 1) IS NULL THEN
      RAISE EXCEPTION 'Nenhum usuário selecionado';
    END IF;

    -- Build target_info with usernames for history display
    SELECT jsonb_build_object(
      'mode', 'users',
      'user_count', array_length(p_user_ids, 1),
      'usernames', COALESCE(jsonb_agg(p.username), '[]'::jsonb)
    ) INTO v_target_info
    FROM profiles p
    WHERE p.id = ANY(p_user_ids);

    FOREACH v_user_id IN ARRAY p_user_ids
    LOOP
      INSERT INTO notifications (user_id, title, message, type, action_url, todos, can_delete, read, target_info)
      VALUES (v_user_id, p_title, p_message, p_type, p_action_url, false, true, false, v_target_info);
      v_count := v_count + 1;
    END LOOP;

  ELSE
    RAISE EXCEPTION 'Modo inválido: %', p_mode;
  END IF;

  RETURN v_count;
END;
$$;
