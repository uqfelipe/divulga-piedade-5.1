-- Grant write permissions on news table to authenticated (RLS still enforces access control)
GRANT INSERT, UPDATE, DELETE ON TABLE public.news TO authenticated;
