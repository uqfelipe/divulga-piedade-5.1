
# Correção: "permission denied for table users"

## Causa raiz

A RLS policy criada executa uma subquery em `auth.users`:

```sql
acesso_email = (SELECT email FROM auth.users WHERE id = auth.uid())
```

O cliente Supabase com a chave anônima (anon key) **não tem acesso à tabela `auth.users`** — ela é restrita ao service role. Portanto, quando a RLS tenta executar essa subquery para validar o UPDATE, o Postgres retorna `permission denied for table users`.

Este é exatamente o mesmo problema que o projeto já resolveu em outros lugares (como `can_edit_business`) usando funções `SECURITY DEFINER`.

## Solução

### Passo 1 — Criar função `can_edit_driver` com SECURITY DEFINER

Criar uma função que roda com privilégios elevados (como o service role) e faz a verificação de forma segura:

```sql
CREATE OR REPLACE FUNCTION public.can_edit_driver(p_driver_id integer)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.drivers d
    JOIN auth.users u ON u.id = auth.uid()
    WHERE d.id = p_driver_id
      AND (
        d.user_id = auth.uid()
        OR (
          d.acesso_email IS NOT NULL
          AND LOWER(TRIM(d.acesso_email)) = LOWER(TRIM(u.email))
        )
      )
  )
$$;
```

Como a função é `SECURITY DEFINER`, ela acessa `auth.users` com os privilégios do seu criador (superuser/postgres), não do usuário anônimo. É o mesmo padrão de `can_edit_business` já existente no projeto.

### Passo 2 — Substituir a RLS policy problemática

Remover a policy atual que causa o erro e criar uma nova usando a função:

```sql
-- Remove a policy problemática
DROP POLICY IF EXISTS "Users can update driver profile via acesso_email" ON public.drivers;

-- Cria nova policy usando a função segura
CREATE POLICY "Users can update driver profile via acesso_email"
ON public.drivers
FOR UPDATE
USING (can_edit_driver(id))
WITH CHECK (can_edit_driver(id));
```

## Por que é seguro

- A função `SECURITY DEFINER` é o padrão já adotado no projeto (ver `can_edit_business`, `has_role`, `is_admin`, etc.)
- O acesso ao `auth.users` acontece dentro da função controlada, não no cliente
- O `search_path = public` previne ataques de injeção via schema
- A lógica verifica tanto `user_id` quanto `acesso_email`, cobrindo ambos os casos

## Arquivo alterado

Apenas uma nova migration SQL — nenhum arquivo de código precisa mudar.

## Fluxo após a correção

```text
Motorista clica "Salvar Alterações"
  → Supabase executa UPDATE na tabela drivers
  → RLS chama can_edit_driver(id) — função SECURITY DEFINER
  → Função acessa auth.users internamente (com privilégios elevados)
  → Verifica: user_id = auth.uid() OU acesso_email = email do usuário
  → Retorna true → UPDATE permitido
  → user_id vinculado automaticamente no payload
  → Toast "Perfil atualizado com sucesso!"
```
