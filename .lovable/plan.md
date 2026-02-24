
# Corrigir Carregamento do Perfil e Login com Clerk

## Problema raiz

O Supabase recebe o JWT do Clerk mas nao encontra a claim `role: authenticated`, entao trata a requisicao como `anon`. O role `anon` NAO tem permissao de SELECT nas tabelas `profiles` e `user_roles`, fazendo com que todas as queries falhem silenciosamente e a pagina fique em branco.

Alem disso, o `ClerkProvider` esconde TODA a UI do Clerk via `appearance.elements`, incluindo o componente `RedirectToSignIn` que deveria mostrar a tela de login.

## Correcoes necessarias

### 1. Configurar claim `role` no Clerk Dashboard (OBRIGATORIO - acao do usuario)
O usuario precisa ir no dashboard do Clerk:
- Sessions > Customize session token
- Adicionar: `{"role": "authenticated"}`
- Salvar

Sem isso, nenhuma query autenticada funciona no Supabase.

### 2. Remover appearance que esconde a UI do Clerk
**Arquivo: `src/App.tsx`**

Remover o bloco `appearance` do `ClerkProvider` que faz `display: 'none'` em todos os elementos. Isso impede que o `RedirectToSignIn` funcione e que qualquer componente Clerk seja visivel.

Alternativa: manter o appearance mas sem esconder `rootBox`, `card`, `modalBackdrop` e `modalContent` globalmente.

### 3. Adicionar grant SELECT para `anon` nas tabelas essenciais (fallback parcial)
Para que paginas publicas (que nao requerem login) funcionem, o role `anon` precisa de SELECT em tabelas publicas. As tabelas `profiles` e `user_roles` ja tem RLS policies que controlam o acesso - mas o `anon` precisa pelo menos do GRANT para que as policies sejam avaliadas.

Tabelas que precisam de GRANT SELECT para `anon`:
- `profiles` (ja tem policy "No direct public access" com `USING(false)` para anon, mas o GRANT e necessario para RLS ser avaliado)
- `user_roles` (tem policy publica para admin/moderator roles)

Migrations SQL:
```sql
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT ON public.user_roles TO anon;
```

Nota: as RLS policies ja existentes protegem os dados. O GRANT apenas permite que as policies sejam avaliadas em vez de dar "permission denied" antes mesmo de checar RLS.

### 4. Melhorar tratamento de erro no Profile.tsx
Adicionar log de erro e feedback visual quando as queries falham, para que o usuario veja uma mensagem de erro em vez de uma pagina em branco.

## Detalhes tecnicos

### Fluxo atual (quebrado):
1. Usuario logado via Clerk
2. Supabase recebe JWT do Clerk
3. JWT nao tem `role: authenticated`
4. Supabase usa role `anon`
5. `anon` nao tem GRANT SELECT em `profiles`/`user_roles`
6. Query retorna "permission denied"
7. React Query recebe erro, pagina fica em branco

### Fluxo correto (apos correcoes):
1. Usuario logado via Clerk
2. JWT inclui `role: authenticated` (configurado no dashboard)
3. Supabase usa role `authenticated`
4. RLS policies permitem acesso ao proprio perfil (`auth.uid() = id`)
5. Dados carregam normalmente

### Mudancas em codigo

**`src/App.tsx`**: Remover o objeto `appearance` do `ClerkProvider`, ou pelo menos remover as regras que fazem `display: 'none'` nos elementos do Clerk.

**Migration SQL**: GRANT SELECT em `profiles` e `user_roles` para o role `anon`.

### Acao manual do usuario
Acessar https://dashboard.clerk.com > Sessions > Customize session token > adicionar `{"role": "authenticated"}` e salvar. Esta e a correcao mais critica e sem ela o sistema nao funciona.
