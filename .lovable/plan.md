
# Diagnóstico: Views Públicas Retornam Array Vazio

## Causa Raiz Confirmada

O browser tool comprovou a falha:

```
GET /rest/v1/profiles_public?...
Authorization: Bearer [anon-key]
Response: 200 OK — body: []
```

A `information_schema.role_table_grants` retornou **vazio** para as três views, confirmando que os `GRANT SELECT` **não foram aplicados ao banco** — a migração anterior foi gravada no arquivo mas não executada.

O PostgREST (camada de API REST do Supabase) exige `GRANT SELECT` explícito para que os roles `anon` e `authenticated` acessem qualquer objeto — mesmo views que consultam dados visíveis. Sem o GRANT, a API retorna `[]` com HTTP 200.

## Situação Atual

| View | GRANT anon | GRANT authenticated | Resultado na UI |
|---|---|---|---|
| `profiles_public` | ❌ Ausente | ❌ Ausente | "Nenhum usuário disponível" |
| `business_profiles_public` | ❌ Ausente | ❌ Ausente | Lista vazia de comércios |
| `drivers_public` | ❌ Ausente | ❌ Ausente | Lista vazia de motoristas |

## Problema Adicional Descoberto

A rota `/all-businesses` não existe — exibe 404. A rota correta é `/businesses` (confirmado no routes/index.tsx linha 158). Isso não é novo, mas foi descoberto durante a verificação.

## Solução

Executar os GRANTs diretamente via nova migração SQL:

```sql
-- Conceder leitura pública nas views públicas para os roles do Supabase
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
GRANT SELECT ON public.drivers_public TO anon, authenticated;
```

Esta é a única mudança necessária. Nenhum código precisa ser alterado.

## Verificação Após Aplicar

Após aplicar os GRANTs, os seguintes cenários voltarão a funcionar:
- `/users` — listagem de usuários visível para todos
- `/businesses` — listagem de comércios visível para todos
- `/drivers/all` — listagem de motoristas visível para todos
- `/user/:id` — perfil público de outro usuário carrega corretamente

## Arquivos Modificados

| Arquivo | Mudança |
|---|---|
| Nova migração SQL | GRANT SELECT nas 3 views para `anon` e `authenticated` |

Zero mudanças de código — apenas SQL.
