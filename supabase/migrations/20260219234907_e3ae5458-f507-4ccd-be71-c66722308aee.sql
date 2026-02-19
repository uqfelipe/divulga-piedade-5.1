ALTER TABLE public.sell_item_reports
  ADD CONSTRAINT sell_item_reports_sell_item_id_fkey
  FOREIGN KEY (sell_item_id)
  REFERENCES public.sell_items(id)
  ON DELETE CASCADE;