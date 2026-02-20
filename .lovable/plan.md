
# Corrigir Acesso Anônimo às Views Públicas

## Problema Identificado

Após restringir o RLS das tabelas `profiles`, `drivers` e `business_profiles`, as views públicas (`profiles_public`, `business_profiles_public`, `drivers_public`) pararam de retornar dados para usuários não autenticados.

**Causa raiz confirmada**: a API retorna `[]` para a query:
```
GET /rest/v1/profiles_public?is_hidden=eq.false&...
Response Body: []
```

A tabela `profiles` tinha a política `USING (is_hidden = false OR is_hidden IS NULL)` que permitia leitura pública diretamente. As views `profiles_public`, `business_profiles_public` e `drivers_public` **nunca receberam GRANT de SELECT** para os roles `anon` e `authenticated` no PostgreSQL — elas dependiam implicitamente da política da tabela base.

Agora que a tabela base bloqueia acesso público com `USING (false)`, as views precisam ter permissão explícita no nível do PostgreSQL (GRANT) para que os roles `anon` e `authenticated` possam consultá-las.

**Verificação confirmada**: a query `information_schema.role_table_grants` retornou vazio para todas as três views, comprovando a ausência de GRANTs.

## Solução

Uma única migração SQL que concede `SELECT` para `anon` e `authenticated` nas três views públicas.

```sql
-- Conceder leitura pública nas views públicas
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
GRANT SELECT ON public.drivers_public TO anon, authenticated;
```

A view `notifications_with_user` **não recebe GRANT** — ela é interna e não deve ser acessível publicamente.

## Arquivo Modificado

| Arquivo | Mudança |
|---|---|
| Nova migração SQL | GRANT SELECT nas 3 views públicas para `anon` e `authenticated` |

## Impacto

- Listagem de usuários na home e em `/users` volta a funcionar
- Listagem de comércios via `business_profiles_public` continua funcionando (se estava quebrando)
- Listagem de motoristas via `drivers_public` continua funcionando
- A tabela `profiles` base continua bloqueada — dados PII não expostos
- Zero mudança de código necessária
