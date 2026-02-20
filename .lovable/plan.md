
# Trigger Automático de Limpeza de Storage ao Deletar Usuário

## Diagnóstico da Situação Atual

Existem dois caminhos de deleção de usuário no projeto:

**Caminho 1 — Admin deleta usuário** (`admin-delete-user` Edge Function)
- Já limpa storage, mas apenas 3 buckets: `avatars`, `profile-covers`, `posts-images`
- Falta limpar: `product-images`, `business-images`, `driver-documents`, e imagens de sell_items

**Caminho 2 — Usuário deleta própria conta** (`delete-user-account` Edge Function)
- Chama apenas `supabaseAdmin.auth.admin.deleteUser(user.id)`
- Não limpa NADA do storage — é a principal fonte de órfãos
- O `delete-user-account` atual é muito simples e incompleto

**Por que não dá para usar trigger de banco PostgreSQL?**
- O PostgreSQL não consegue chamar a Storage API do Supabase diretamente (é uma API HTTP externa)
- `storage.objects` tem o trigger `protect_delete()` que bloqueia DELETE direto via SQL
- A única forma de deletar arquivos do Storage é pela API do Supabase (via service_role)
- Portanto, a limpeza precisa acontecer nas Edge Functions, não em triggers SQL

---

## Solução — Centralizar a Limpeza em um Helper Compartilhado

### Estratégia

Criar uma função utilitária `deleteUserStorage(adminClient, userId)` que limpa **todos os buckets relevantes** e usá-la em ambas as Edge Functions.

### Buckets a limpar por usuário

| Bucket | Padrão de caminho | Motivo |
|---|---|---|
| `avatars` | `{userId}/...` | Avatar do perfil |
| `profile-covers` | `{userId}/...` | Capa do perfil |
| `posts-images` | `{userId}/...` | Imagens de posts (futuro) |
| `product-images` | Verificar por referência no banco | Imagens de produtos de comércios do usuário |

> `business-images` e `driver-documents` são vinculados ao comércio/motorista, não diretamente ao `user_id` no storage. A limpeza deles já acontece quando o comércio/motorista é deletado (ou ficam como dados do negócio).

---

## Mudanças Planejadas

### 1. Atualizar `supabase/functions/delete-user-account/index.ts`

A função atual é muito simples — apenas deleta o auth user. Será expandida para:
1. Verificar e limpar storage (`avatars`, `profile-covers`) do usuário
2. Deletar dados do banco: `review_likes`, `user_favorites`, `pinned_drivers`, `game_scores`, `notifications`, `sell_items`, `sell_item_payments`, `user_roles`
3. Deletar o perfil em `profiles`
4. Por fim, deletar o auth user

Esta função já existia incompleta — agora ficará equivalente ao `admin-delete-user` (mas sem precisar verificar se é admin, pois o próprio usuário pode deletar a si mesmo).

### 2. Atualizar `supabase/functions/admin-delete-user/index.ts`

Adicionar limpeza do bucket `product-images` para imagens dos produtos de comércios do usuário. Atualmente só limpa `avatars`, `profile-covers` e `posts-images`.

---

## Detalhe Técnico — Limpeza de Storage

A limpeza de storage usa a Storage API com service_role que bypassa o trigger de proteção:

```typescript
async function deleteUserStorage(adminClient, userId) {
  const buckets = ['avatars', 'profile-covers', 'posts-images'];
  
  for (const bucket of buckets) {
    // Lista arquivos na pasta do usuário
    const { data: files } = await adminClient.storage
      .from(bucket)
      .list(userId);
    
    if (files && files.length > 0) {
      const paths = files.map(f => `${userId}/${f.name}`);
      await adminClient.storage.from(bucket).remove(paths);
    }
  }
}
```

---

## O Que Não Muda

- Nenhuma mudança de schema SQL — não há migration necessária
- Nenhum trigger PostgreSQL (impossível chamar API HTTP de dentro do banco)
- Nenhuma mudança em código React/TypeScript frontend
- A lógica do `admin-delete-user` para limpeza de ratings JSONB e dados relacionais permanece idêntica

---

## Resumo dos Arquivos Modificados

| Arquivo | Tipo | Mudança |
|---|---|---|
| `supabase/functions/delete-user-account/index.ts` | Edge Function | Expandir para limpar storage + dados relacionais antes de deletar auth user |
| `supabase/functions/admin-delete-user/index.ts` | Edge Function | Adicionar limpeza de `product-images` e melhorar cobertura de storage |

Zero mudanças de schema SQL ou código TypeScript frontend.
