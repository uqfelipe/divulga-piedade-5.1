SELECT cron.schedule(
  'check-verified-expiration',
  '0 * * * *',
  $$
  SELECT
    net.http_post(
      url:='https://cdowwstpzmyyiacuwpti.supabase.co/functions/v1/check-verified-expiration',
      headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkb3d3c3Rwem15eWlhY3V3cHRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzNDE0NTQsImV4cCI6MjA4MDkxNzQ1NH0.fL1A7L7FgdvEP1KE2jXIvQ8Q5jxysXhWlvIPQWxZ2GA"}'::jsonb,
      body:='{"time": "now"}'::jsonb
    ) AS request_id;
  $$
);