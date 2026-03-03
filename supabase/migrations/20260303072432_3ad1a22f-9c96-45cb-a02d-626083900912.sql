-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Schedule daily cleanup at 3 AM UTC
SELECT cron.schedule(
  'cleanup-old-notifications',
  '0 3 * * *',
  $$
  SELECT net.http_post(
    url:='https://cdowwstpzmyyiacuwpti.supabase.co/functions/v1/cleanup-old-notifications',
    headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkb3d3c3Rwem15eWlhY3V3cHRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzNDE0NTQsImV4cCI6MjA4MDkxNzQ1NH0.fL1A7L7FgdvEP1KE2jXIvQ8Q5jxysXhWlvIPQWxZ2GA"}'::jsonb,
    body:='{"source": "cron"}'::jsonb
  ) as request_id;
  $$
);