-- Deletar único registro restante com email claramente falso
DELETE FROM public.account_recovery
WHERE id = '4df75374-ddc4-4c9b-aa11-ba9be291c136'
  AND email = '8x507ptlio@xkxkud.com';