

## Corrigir pagina que nao carrega apos login (skeletons infinitos)

### Problema

Apos o login com sucesso (bridge retorna 200), a pagina fica presa nos skeletons de carregamento para sempre. O usuario ve apenas retangulos cinza sem conteudo.

### Causa raiz (2 bugs)

**Bug 1 — `isLoading` nunca vira `false` quando o bridge ja foi chamado**

No `AuthContext.tsx`, o useEffect principal (linha 130) tem 2 ramos:
- `isAuthenticated && !isBridgeCalled()` → chama o bridge, seta `isLoading = false` ao final
- `!isAuthenticated` → seta `isLoading = false`

Mas quando `isAuthenticated = true` E `isBridgeCalled() = true` (ou seja, apos o bridge ter sido bem-sucedido e a pagina recarregar ou o componente remontar), **nenhum ramo e executado**. O `isLoading` comeca como `true` e nunca muda para `false`.

Resultado: todos os componentes que dependem de `useAuth().isLoading` ficam eternamente no estado de carregamento (skeletons).

**Bug 2 — Bridge nao retorna `name` nem `avatar_url` no objeto `user`**

A Edge Function `auth0-bridge` retorna apenas `id` e `email` no campo `user` (linhas 222-228 da funcao). Porem o `AuthContext` (linha 195) espera `data.user.name` e `data.user.avatar_url`, que sao `undefined`. Isso faz com que mesmo apos login o nome e avatar fiquem vazios.

### Plano de correcao

**Arquivo 1: `src/contexts/AuthContext.tsx`**

Adicionar um terceiro ramo no useEffect principal para tratar o caso em que Auth0 ja esta autenticado E o bridge ja foi chamado:

```text
else if (isAuthenticated && auth0User && isBridgeCalled(auth0User.sub)) {
  // Bridge ja foi chamado com sucesso — apenas verificar sessao Supabase existente
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) {
      const supaUser = data.session.user;
      setUser({
        id: supaUser.id,
        email: supaUser.email ?? null,
        name: supaUser.user_metadata?.name ?? supaUser.user_metadata?.full_name ?? null,
        avatarUrl: supaUser.user_metadata?.avatar_url ?? null,
      });
    }
    setIsLoading(false);
  });
}
```

**Arquivo 2: `supabase/functions/auth0-bridge/index.ts`**

Incluir `name` e `avatar_url` no objeto `user` da resposta JSON:

```text
user: {
  id: sessionData.session.user.id,
  email: sessionData.session.user.email,
  name: name,
  avatar_url: picture,
},
```

### Arquivos alterados

- `src/contexts/AuthContext.tsx` — adicionar ramo para bridge ja concluido
- `supabase/functions/auth0-bridge/index.ts` — incluir name/avatar_url na resposta

### Resultado esperado

Apos o login, a pagina carrega normalmente com todos os dados e imagens. O nome e foto do usuario aparecem no header. Em recarregamentos de pagina, a sessao e restaurada sem chamar o bridge novamente.

