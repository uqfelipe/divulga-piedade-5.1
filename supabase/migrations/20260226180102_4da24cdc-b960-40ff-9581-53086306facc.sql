-- Adicionar coluna city jsonb na tabela news
ALTER TABLE public.news ADD COLUMN city jsonb;

-- Comentário para documentação
COMMENT ON COLUMN public.news.city IS 'Cidades onde a notícia será exibida (array jsonb). Notícias sem cidade são visíveis para todos.';
