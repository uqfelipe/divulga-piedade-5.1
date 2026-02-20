
# Problema: Motorista sem `user_id` Vinculado

## Diagnóstico

O motorista do ID 2 (`Roberto Santos Oliveira`) tem `user_id = null` no banco. O perfil foi criado pelo admin com apenas `acesso_email = daniel@gmail.com`. A RLS da tabela `drivers` para UPDATE exige `auth.uid() = user_id`, mas como `user_id` é nulo, a condição nunca é satisfeita — por isso o erro aparece.

O sistema atualmente:
- Identifica o dono corretamente via `acesso_email` (o botão "Editar perfil" aparece)
- Mas bloqueia o save porque a RLS só permite `user_id = auth.uid()`

## Solução: Auto-vinculação do `user_id` + Nova RLS Policy

### Parte 1 — Nova RLS Policy para `acesso_email`

Criar uma nova policy de UPDATE que também permite salvar quando o email do usuário logado coincide com `acesso_email`:

```sql
CREATE POLICY "Users can update driver profile via acesso_email"
ON public.drivers
FOR UPDATE
USING (
  acesso_email IS NOT NULL AND
  acesso_email = (SELECT email FROM auth.users WHERE id = auth.uid())
)
WITH CHECK (
  acesso_email IS NOT NULL AND
  acesso_email = (SELECT email FROM auth.users WHERE id = auth.uid())
);
```

Isso resolve o problema imediatamente para qualquer motorista cujo perfil foi criado apenas com `acesso_email`.

### Parte 2 — Auto-vincular `user_id` ao salvar

No `handleSave` do `DriverEditProfile.tsx`, quando o motorista acessa via `acesso_email` (sem `user_id`), incluir `user_id: user.id` no payload do UPDATE. Isso vincula permanentemente o `user_id` ao salvar pela primeira vez, resolvendo para sempre as próximas edições.

```tsx
// Adicionar user_id ao payload de save quando ainda não está vinculado
const updatePayload = {
  name: form.name,
  // ... outros campos ...
  // Auto-vincula user_id se ainda não estiver vinculado
  ...(driverUserId ? {} : { user_id: user.id }),
};
```

Após o save, o `user_id` fica populado no banco e nas próximas vezes a RLS original (`user_id = auth.uid()`) já funciona normalmente.

### Parte 3 — Remover o bloqueio na UI

Atualmente o botão "Salvar" está desabilitado (`disabled={!driverUserId}`) e o `handleSave` retorna erro imediatamente quando `driverUserId` é nulo. Com a nova RLS, isso não é mais necessário — o save funciona via `acesso_email`. Remover essa restrição.

## Arquivos alterados

| Arquivo | Mudança |
|---|---|
| Migration SQL | Nova RLS policy `acesso_email` para UPDATE em `drivers` |
| `src/pages/DriverEditProfile.tsx` | Remover bloqueio de save sem `user_id`, adicionar `user_id` no payload quando não vinculado |

## Fluxo após a correção

```text
Motorista acessa /driver/2/edit via acesso_email
  → isOwner = true (via acesso_email)
  → Formulário carrega normalmente
  → Edita dados e clica "Salvar Alterações"
  → UPDATE executado: nova RLS permite via acesso_email
  → user_id: user.id é incluído no payload → perfil vinculado permanentemente
  → Toast "Perfil atualizado com sucesso!"
  → Redireciona para /driver/2
  → Na próxima edição, user_id já está preenchido → RLS original funciona
```

## Por que é seguro

- A policy verifica o email via `auth.users` (server-side, não cliente) — não pode ser manipulada
- O `acesso_email` só é definido pelo admin, então apenas o admin controla quem tem acesso
- A auto-vinculação do `user_id` é feita dentro da mesma transação da RLS, então só funciona se o email realmente coincidir
