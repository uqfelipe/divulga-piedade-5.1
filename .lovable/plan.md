
# Deletar Usuário Completamente pelo Painel Admin

## Objetivo
Adicionar um botão de exclusão de usuário na tabela de AdminUsers que, ao ser confirmado, apaga permanentemente:
- A conta de autenticação (auth.users via service role)
- O perfil (profiles)
- Todos os anúncios publicados (sell_items)
- Todas as notícias criadas (news)
- Todos os posts criados (posts)
- Comentários em posts (post_comments)
- Reações em posts (post_reactions)
- Avaliações de comércios (business_ratings dentro do JSONB da tabela business_profiles)
- Avaliações de motoristas (driver_ratings dentro do JSONB da tabela drivers)
- Curtidas em avaliações (review_likes)
- Favoritos salvos (user_favorites)
- Notificações (notifications)
- Votos em enquetes (poll_votes)
- Denúncias feitas (sell_item_reports, post_reports)
- Dados de recuperação de conta (account_recovery)
- Pagamentos de sell_items (sell_item_payments)
- Arquivos de mídia nos buckets (avatars, profile-covers, posts-images, posts-images do usuário)

## Arquitetura da Solução

### 1. Nova Edge Function: `admin-delete-user`
Será criada uma **nova** edge function dedicada exclusivamente para admins, separada da `delete-user-account` (que é para o próprio usuário deletar a conta).

**Por que uma nova edge function?**
- Requer verificação de que o **chamador** é admin, não que o **target** é o usuário logado
- Pode receber qualquer `userId` como parâmetro
- Usa service role para deletar tudo em cascata de forma segura

**Fluxo da função:**
```text
1. Verifica que o chamador (admin) está autenticado
2. Verifica que o chamador tem role 'admin' via user_roles
3. Recebe o targetUserId no body da requisição
4. Deleta dados em cascata na ordem correta:
   - sell_item_payments (by user_id)
   - sell_item_reports (by reporter_id)
   - post_reports (by reporter_id)
   - review_likes (by user_id)
   - poll_votes (by user_id)
   - post_reactions (by user_id)
   - post_comments (by user_id)
   - posts (by author)
   - news (by author_id)
   - sell_items (by user_id ou seller_id)
   - notifications (by user_id)
   - user_favorites (by user_id)
   - pinned_drivers (by user_id)
   - game_scores (by user_id)
   - user_roles (by user_id)
   - account_recovery (by user_id)
   - profiles (by id) — o cascade do banco limpa o resto
   - auth.admin.deleteUser(targetUserId) — deleta da autenticação
5. Retorna sucesso
```

### 2. Atualização do `AdminUsers.tsx`
- Importar o ícone `Trash2` do lucide-react
- Adicionar estado `deleteConfirmUser` para controlar qual usuário está sendo confirmado para exclusão
- Adicionar um botão vermelho de lixeira nas ações de cada linha
- Ao clicar, abrir o `ElegantAlert` com tipo `error` pedindo confirmação
- Ao confirmar, chamar a edge function `admin-delete-user` com o `targetUserId`
- Exibir loading no botão durante a operação
- Após sucesso: remover o usuário da lista local + toast de sucesso

## Arquivos a Modificar

| Arquivo | Ação |
|---|---|
| `supabase/functions/admin-delete-user/index.ts` | Criar (nova edge function) |
| `src/components/admin/AdminUsers.tsx` | Adicionar botão de deletar + dialog de confirmação |

## Segurança
- A edge function **rejeita** qualquer chamada de quem não for admin
- A edge function usa `SUPABASE_SERVICE_ROLE_KEY` apenas para deletar, nunca exposta ao cliente
- O admin não pode deletar a si mesmo (verificação adicional)
- O dialog de confirmação mostra o nome do usuário para evitar exclusão acidental

## Detalhes Técnicos

**Lógica de deleção de avaliações em JSONB:**
Os ratings de comércios e motoristas são armazenados como JSONB dentro das tabelas `business_profiles` e `drivers`. Para limpar esses rastros, a edge function irá:
1. Buscar todos os comércios que têm reviews do usuário no campo `ratings->reviews`
2. Filtrar o array removendo reviews do `user_id` alvo
3. Recalcular média e contagem
4. Atualizar o registro

O mesmo processo para a tabela `drivers`.

**Ordem de deleção (sem violar foreign keys):**
As tabelas não têm foreign keys cruzadas explícitas (o schema usa UUIDs soltos), então a ordem é por segurança lógica, não por constraint. A deleção do `auth.users` é sempre o último passo.
