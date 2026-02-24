
# Corrigir sessao nao mantida apos login

## Problema raiz
A edge function `clerk-auth-bridge` cria um JWT customizado com um `session_id` aleatorio que nao existe na tabela `auth.sessions` do Supabase. Quando o cliente chama `supabase.auth.setSession()`, o Supabase tenta validar essa sessao no servidor e retorna erro 403 ("Session not found"). Por isso o usuario nao aparece logado.

## Solucao
Substituir a geracao de JWT customizado por uma autenticacao real no Supabase. A edge function vai:

1. Encontrar ou criar o usuario no Supabase (como ja faz hoje)
2. Definir uma senha deterministica para o usuario (baseada no Clerk user ID + um segredo)
3. Usar `signInWithPassword` para autenticar o usuario e obter tokens reais do Supabase (access_token e refresh_token validos)
4. Retornar esses tokens reais para o cliente

## Alteracoes

### Arquivo: `supabase/functions/clerk-auth-bridge/index.ts`
- Remover toda a funcao `createSupabaseJWT` (nao sera mais necessaria)
- Remover a referencia ao `JWT_SECRET`
- Apos encontrar/criar o usuario, gerar uma senha deterministica usando HMAC-SHA256 do Clerk user ID com o `SUPABASE_SERVICE_ROLE_KEY` como segredo
- Atualizar a senha do usuario no Supabase usando `admin.updateUserById`
- Criar um segundo cliente Supabase (nao-admin) para chamar `auth.signInWithPassword` com email + senha deterministica
- Retornar o `access_token`, `refresh_token` e `expires_in` reais da sessao

### Arquivo: `src/contexts/AuthContext.tsx`
- Ajustar `scheduleTokenRefresh` para usar `supabase.auth.refreshSession()` nativo em vez de chamar o bridge novamente (ja que temos tokens reais, o refresh funciona naturalmente)
- Simplificar o fluxo geral, pois com sessoes reais o Supabase gerencia a persistencia automaticamente

### Detalhes tecnicos

```text
Fluxo atual (quebrado):
  Clerk login -> Bridge gera JWT fake -> setSession() -> Supabase rejeita (session_id inexistente) -> usuario nao logado

Fluxo corrigido:
  Clerk login -> Bridge faz signInWithPassword real -> retorna tokens validos -> setSession() -> Supabase aceita -> usuario logado
```

A senha deterministica e calculada assim:
- Input: Clerk user ID (ex: "user_2abc...")
- Chave: SUPABASE_SERVICE_ROLE_KEY (segredo do servidor)
- Resultado: HMAC-SHA256 convertido em hex, usado como senha
- Isso garante que a mesma senha e gerada para o mesmo usuario sempre, sem precisar armazenar nada

O refresh de token passa a usar o mecanismo nativo do Supabase (`refreshSession()`), eliminando a necessidade de chamar o bridge periodicamente.
