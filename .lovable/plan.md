

# Remover a funcionalidade de Postagens

## O que sera feito

Remover completamente a opcao de "Postagem" do aplicativo, mantendo apenas "Divulgacao" (anuncios/sell items).

## Alteracoes necessarias

### 1. Navegacao inferior (BottomNavigation.tsx)
- Remover "Postagem" do menu "Publicar" (popover)
- Como so sobrara "Divulgacao", o botao "Publicar" pode virar um link direto para `/sell-items` sem popover, ou manter o popover apenas com "Divulgacao"

### 2. Rotas (routes/index.tsx)
- Remover as rotas: `/posts`, `/create-post`, `/posts/:id/edit`, `/my-posts`
- Remover os imports lazy: Posts, CreatePost, EditPost, MyPosts

### 3. Pagina inicial (pages/Index.tsx)
- Remover o import e uso de `PostsSection`

### 4. Pagina de Favoritos (Favorites)
- Verificar se ha referencia a posts nos favoritos e remover se necessario

### 5. Componentes de perfil de usuario
- Verificar `UserProfileTabs.tsx` para remover aba de posts do perfil

---

### Detalhes tecnicos

**Arquivos a modificar:**
- `src/components/BottomNavigation.tsx` - remover item "Postagem" do `postMenuItems`, simplificar popover
- `src/routes/index.tsx` - remover 4 rotas e 4 imports de posts
- `src/pages/Index.tsx` - remover `PostsSection` import e uso (linhas 23, 86-88)

**Arquivos que podem ser removidos (nao serao mais usados):**
- `src/pages/Posts.tsx`
- `src/pages/CreatePost.tsx`
- `src/pages/EditPost.tsx`
- `src/pages/MyPosts.tsx`
- `src/components/home/PostsSection.tsx`
- `src/components/posts/` (pasta inteira - PostCard, PostFeed, PostFilterBar, create-post, etc.)
- `src/hooks/posts/` (pasta inteira)
- `src/hooks/usePosts.tsx`
- `src/hooks/usePostsInfiniteScroll.tsx`
- `src/hooks/usePostComments.tsx`
- `src/hooks/usePostReactions.tsx`

**Nota:** Os dados de posts no banco de dados (tabela `posts`) nao serao afetados - apenas a interface sera removida.

