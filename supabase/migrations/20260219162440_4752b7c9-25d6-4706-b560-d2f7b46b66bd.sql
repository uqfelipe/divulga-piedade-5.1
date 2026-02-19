
CREATE TABLE public.pinned_drivers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  driver_id integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, driver_id)
);

ALTER TABLE public.pinned_drivers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own pins"
ON public.pinned_drivers FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own pins"
ON public.pinned_drivers FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own pins"
ON public.pinned_drivers FOR DELETE
USING (auth.uid() = user_id);
