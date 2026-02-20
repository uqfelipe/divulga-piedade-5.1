
# Auto-banimento por Conteúdo Impróprio via IA

## Objetivo

Quando o Gemini reprovar um anúncio por conteúdo pornográfico ou +18, o usuário será automaticamente banido da plataforma, receberá uma notificação no sistema e será redirecionado para a página `/banido`.

## Como funciona o sistema de banimento atual

O sistema já possui toda a infraestrutura necessária:
- Coluna `is_banned` e `ban_reason` na tabela `profiles`
- Página `/banido` (`src/pages/Banned.tsx`)
- O router verifica `is_banned` e redireciona automaticamente para `/banido`
- `SUPABASE_SERVICE_ROLE_KEY` já está configurado como secret

## O que será alterado

### 1. Edge Function `moderate-content/index.ts`

A função receberá um campo adicional `userId` no body. Quando `safe = false`, ela usará o **Service Role Key** para:

1. Atualizar `profiles` SET `is_banned = true`, `ban_reason = "Tentativa de publicar conteúdo impróprio/pornográfico detectada pela IA"`
2. Inserir uma notificação na tabela `notifications` informando o motivo do banimento

A resposta continuará retornando `{ safe: false, reason: "..." }` para o frontend, que já trata esse caso. O banimento acontece **dentro da Edge Function** com privilégios de service role, impossibilitando que o frontend contorne.

### 2. `src/pages/CreateSellItem.tsx`

Adicionar o `user?.id` ao body da chamada da edge function `moderate-content`:

```typescript
const modResponse = await supabase.functions.invoke('moderate-content', {
  body: {
    imageUrls,
    title: data.title,
    description: data.description,
    userId: user?.id,  // <-- novo campo
  },
});
```

Após a resposta de reprovação, o frontend não precisa fazer mais nada — o router já detecta `is_banned = true` e redireciona automaticamente para `/banido` na próxima verificação de rota.

## Fluxo completo

```text
Usuário tenta publicar conteúdo +18
  → Upload de imagens feito
  → Frontend chama moderate-content com userId
      → Gemini analisa e retorna safe: false
      → Edge Function bane o usuário via service role:
          UPDATE profiles SET is_banned = true, ban_reason = "..." WHERE id = userId
          INSERT INTO notifications (...)
      → Retorna { safe: false, reason: "..." }
  → Frontend exibe toast de reprovação (duração infinita)
  → Router detecta is_banned = true na próxima verificação
  → Usuário é redirecionado para /banido automaticamente
```

## Detalhes técnicos da Edge Function

```typescript
// Após confirmar safe = false:
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (userId && SUPABASE_URL && SERVICE_ROLE_KEY) {
  // Banir o usuário
  await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`, {
    method: 'PATCH',
    headers: {
      'apikey': SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal',
    },
    body: JSON.stringify({
      is_banned: true,
      ban_reason: `Banido automaticamente pela IA: ${result.reason}`,
      banned_at: new Date().toISOString(),
    }),
  });

  // Criar notificação
  await fetch(`${SUPABASE_URL}/rest/v1/notifications`, {
    method: 'POST',
    headers: { ... },
    body: JSON.stringify({
      user_id: userId,
      title: 'Conta suspensa',
      message: `Sua conta foi suspensa automaticamente por tentativa de publicar conteúdo impróprio: ${result.reason}`,
      type: 'warning',
      action_url: '/banido',
    }),
  });
}
```

## Arquivos modificados

| Arquivo | Alteração |
|---|---|
| `supabase/functions/moderate-content/index.ts` | Adicionar lógica de auto-banimento via service role quando `safe = false` |
| `src/pages/CreateSellItem.tsx` | Passar `userId` no body da chamada à edge function |

## Segurança

- O banimento é feito **server-side** com service role key, não pode ser contornado pelo cliente
- Admins e moderadores não serão banidos (a checagem de `isAdmin/isModerator` já impede que cheguem à moderação — mas podemos adicionar uma guarda na edge function para não banir quem tem papel admin/moderator)
- O sistema já redireciona automaticamente usuários banidos via o router
