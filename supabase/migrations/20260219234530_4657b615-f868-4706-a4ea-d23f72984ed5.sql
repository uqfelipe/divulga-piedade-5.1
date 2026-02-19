
-- Função: notifica o vendedor quando is_active muda de true → false
CREATE OR REPLACE FUNCTION public.notify_seller_on_sell_item_hidden()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_seller_id UUID;
  v_item_title TEXT;
BEGIN
  -- Só disparar quando is_active muda de true → false
  IF OLD.is_active = true AND NEW.is_active = false THEN
    v_seller_id := COALESCE(NEW.seller_id, NEW.user_id);
    v_item_title := NEW.title;

    -- Só notificar se há um vendedor identificado
    IF v_seller_id IS NOT NULL THEN
      PERFORM create_notification(
        v_seller_id,
        'Anúncio ocultado',
        'Seu anúncio "' || v_item_title || '" foi ocultado por receber muitas denúncias da comunidade. Entre em contato com o suporte se acredita que isso foi um engano.',
        'warning',
        '/sell-items',
        'sell_item',
        NEW.id
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger: dispara após qualquer UPDATE em is_active na tabela sell_items
CREATE TRIGGER trigger_notify_seller_on_hide
  AFTER UPDATE OF is_active ON public.sell_items
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_seller_on_sell_item_hidden();
