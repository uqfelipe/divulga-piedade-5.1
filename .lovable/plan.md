

## Corrigir login Third-Party Auth com Clerk

### Problema principal
O Supabase Third-Party Auth exige que o JWT do Clerk contenha a claim `role` com valor `authenticated`. Sem isso, `auth.uid()` retorna `null` e o RPC `get_my_uid` falha, impedindo o login no app.

### Passo 1: Configurar a claim `role` no Clerk (manual, no dashboard do Clerk)

1. Acesse o **Clerk Dashboard** -> **Sessions** -> **Customize session token**
2. Adicione o seguinte JSON customizado:

```text
{
  "role": "authenticated"
}
```

3. Salve as alteracoes

Isso garante que todo JWT emitido pelo Clerk inclua `"role": "authenticated"`, que e o que o Supabase espera para reconhecer o usuario.

### Passo 2: Corrigir funcao `can_edit_driver` (migracao SQL)

A funcao `can_edit_driver` faz `JOIN auth.users u ON u.id = auth.uid()` para acessar o email. Com Third-Party Auth, a tabela `auth.users` pode nao ter o email populado. Deve usar a tabela `profiles` em vez disso.

**Migracao SQL:**

```text
CREATE OR REPLACE FUNCTION public.can_edit_driver(p_driver_id integer)
  RETURNS boolean
  LANGUAGE sql
  STABLE SECURITY DEFINER
  SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.drivers d
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE d.id = p_driver_id
      AND (
        d.user_id = auth.uid()
        OR (
          d.acesso_email IS NOT NULL
          AND p.email IS NOT NULL
          AND LOWER(TRIM(d.acesso_email)) = LOWER(TRIM(p.email))
        )
      )
  )
$$;
```

### Passo 3: Adicionar config para desenvolvimento local (config.toml)

Adicionar a secao `[auth.third_party.clerk]` ao `supabase/config.toml` para que o ambiente local tambem funcione:

```text
[auth.third_party.clerk]
enabled = true
domain = "composed-cicada-14.clerk.accounts.dev"
```

### Resumo das mudancas

| Tipo | O que | Onde |
|---|---|---|
| Manual | Adicionar claim `role: authenticated` | Clerk Dashboard -> Sessions |
| SQL | Corrigir `can_edit_driver` para usar `profiles` em vez de `auth.users` | Migracao no banco |
| Codigo | Adicionar config Third-Party Auth Clerk | `supabase/config.toml` |

### Secao tecnica

- O Supabase Third-Party Auth valida o JWT do Clerk e espera a claim `role` para determinar o papel do Postgres (`authenticated` vs `anon`)
- Sem a claim `role`, todas as requisicoes sao tratadas como `anon`, mesmo com um JWT valido do Clerk
- A funcao `get_my_uid` retorna `auth.uid()` que sera `null` se o papel nao for `authenticated`
- A correcao de `can_edit_driver` e preventiva: evita erros quando o usuario tenta editar motoristas, ja que `auth.users` pode nao ter o campo `email` preenchido com Third-Party Auth

