

# Implementar Avaliacao de Motoristas

## Resumo
Criar um sistema de avaliacao para motoristas, semelhante ao que ja existe para comercios. O usuario clica em "Avaliar", um formulario aparece com estrelas e comentario opcional, e a avaliacao e salva no banco de dados.

## Mudancas no Banco de Dados

1. **Adicionar coluna `ratings` (JSONB) na tabela `drivers`**
   - Estrutura identica ao campo `ratings` de `business_profiles`: `{"average": 0, "count": 0, "reviews": []}`
   - Cada review contem: `id`, `user_id`, `user_name`, `user_avatar`, `rating`, `comment`, `created_at`

2. **Criar funcao RPC `add_driver_rating`**
   - Recebe: `p_driver_id`, `p_user_id`, `p_rating`, `p_comment`
   - Busca nome/avatar do usuario em `profiles`
   - Adiciona ou atualiza review no JSONB
   - Recalcula media e contagem

3. **Criar funcao RPC `delete_driver_rating`**
   - Remove a avaliacao do usuario do JSONB e recalcula media

4. **Atualizar a view `drivers_public`** para incluir o campo `ratings`

## Mudancas no Frontend

1. **`src/components/drivers/profile/DriverVehicleInfo.tsx`**
   - Adicionar estado para controlar abertura do formulario de avaliacao
   - Ao clicar em "Avaliar", verificar se o usuario esta logado
   - Mostrar formulario com estrelas (reutilizar `RatingStars`) e campo de comentario
   - Mostrar avaliacoes existentes abaixo do formulario
   - Conectar o botao de submit com a funcao RPC `add_driver_rating`

2. **`src/hooks/useDriverData.ts`**
   - Adicionar campo `ratings` ao tipo `DriverData` (JSONB com average, count, reviews)
   - Mapear o campo na query

3. **`src/components/drivers/profile/DriverRatingSection.tsx`** (novo arquivo)
   - Componente que exibe o formulario de avaliacao e lista de avaliacoes
   - Reutiliza `RatingStars` e `RatingForm` adaptados
   - Exibe media e total de avaliacoes

## Detalhes Tecnicos

- A migracao SQL criara a coluna `ratings` com default `{"average": 0, "count": 0, "reviews": []}` na tabela `drivers`
- As funcoes RPC seguem o mesmo padrao de `add_business_rating` / `delete_business_rating`
- A view `drivers_public` sera recriada para incluir `ratings`
- O componente reutiliza `RatingStars` ja existente em `src/components/businesses/RatingStars.tsx`
- Usuario precisa estar logado para avaliar (usa `useAuth` do contexto)
- Apos enviar avaliacao, os dados do motorista sao recarregados

