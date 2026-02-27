-- Migração 1: Remover funções órfãs que referenciam tabelas inexistentes
-- insert_poll_vote e check_user_vote referenciam poll_votes (removida)
-- fetch_public_profiles foi substituída pela view profiles_public

DROP FUNCTION IF EXISTS public.insert_poll_vote(uuid, uuid, integer);
DROP FUNCTION IF EXISTS public.check_user_vote(uuid, uuid);
DROP FUNCTION IF EXISTS public.fetch_public_profiles();