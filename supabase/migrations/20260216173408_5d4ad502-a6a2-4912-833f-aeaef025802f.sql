
-- Delete duplicate pending payments, keeping only the most recent per user+title
DELETE FROM sell_item_payments 
WHERE status = 'pending' 
AND id NOT IN (
  SELECT DISTINCT ON (user_id, sell_item_data->>'title') id 
  FROM sell_item_payments 
  WHERE status = 'pending' 
  ORDER BY user_id, sell_item_data->>'title', created_at DESC
);
