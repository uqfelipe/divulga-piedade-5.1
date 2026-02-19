
-- Função que verifica o número de denúncias e oculta o item automaticamente
CREATE OR REPLACE FUNCTION public.auto_hide_sell_item_on_reports()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_report_count INTEGER;
BEGIN
  -- Contar total de denúncias para este item
  SELECT COUNT(*) INTO v_report_count
  FROM public.sell_item_reports
  WHERE sell_item_id = NEW.sell_item_id;

  -- Se atingiu 10+ denúncias, ocultar o item automaticamente
  IF v_report_count >= 10 THEN
    UPDATE public.sell_items
    SET is_active = false
    WHERE id = NEW.sell_item_id
      AND is_active = true;
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger que dispara após cada nova denúncia inserida
CREATE TRIGGER trigger_auto_hide_sell_item
AFTER INSERT ON public.sell_item_reports
FOR EACH ROW
EXECUTE FUNCTION public.auto_hide_sell_item_on_reports();
