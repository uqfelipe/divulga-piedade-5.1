
# Notificação Automática ao Vendedor ao Ter Anúncio Ocultado

## Diagnóstico atual

### Fluxo existente
O gatilho `trigger_auto_hide_sell_item_on_reports` já está ativo na tabela `sell_item_reports`. Ele executa a função `auto_hide_sell_item_on_reports()` após cada nova denúncia inserida. Quando a contagem atinge 10, faz:

```sql
UPDATE public.sell_items SET is_active = false WHERE id = NEW.sell_item_id AND is_active = true;
```

O problema: esse UPDATE em `sell_items` acontece silenciosamente — o vendedor nunca é avisado.

### O que já existe para aproveitar
- Função `create_notification(p_user_id, p_title, p_message, p_type, p_action_url, p_related_type, p_related_id)` — pronta e funcionando (usada por outros fluxos do sistema).
- Campo `related_type = 'sell_item'` já é reconhecido pelo componente `Notifications.tsx` com ícone roxo (`Megaphone`).
- Realtime no `useNotifications` já escuta INSERT na tabela `notifications` filtrando por `user_id` — a notificação aparecerá instantaneamente como toast ao usuário se ele estiver online.

## Abordagem escolhida: trigger em `sell_items` (AFTER UPDATE)

### Por que não modificar `auto_hide_sell_item_on_reports`?

Modificar a função existente misturaria duas responsabilidades: (1) contar denúncias e ocultar, e (2) notificar. Além disso, o trigger dispara por INSERT em `sell_item_reports` — nesse ponto, o UPDATE de `is_active` ainda não aconteceu, então não há como saber se **este** INSERT específico foi o que causou a ocultação.

### Abordagem correta: novo trigger em `sell_items`

Criar um trigger `AFTER UPDATE OF is_active ON sell_items` que dispara quando `is_active` muda de `true` para `false`, busca o `seller_id` do item e chama `create_notification()`.

Esse trigger é genérico e correto: ele dispara independentemente de quem fez o UPDATE — seja o trigger de denúncias, seja um admin, seja qualquer outro mecanismo futuro.

```
sell_item_reports → INSERT
  → trigger_auto_hide_sell_item (AFTER INSERT)
    → auto_hide_sell_item_on_reports()
      → UPDATE sell_items SET is_active = false  ← NOVO trigger entra aqui
        → notify_seller_on_sell_item_hidden()
          → busca seller_id do item
          → create_notification(seller_id, ...)
```

## O que será criado

### Nova função SQL: `notify_seller_on_sell_item_hidden()`

```sql
CREATE OR REPLACE FUNCTION public.notify_seller_on_sell_item_hidden()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_seller_id UUID;
  v_item_title TEXT;
BEGIN
  -- Só disparar quando is_active muda de true → false
  IF OLD.is_active = true AND NEW.is_active = false THEN
    v_seller_id := COALESCE(NEW.seller_id, NEW.user_id);
    v_item_title := NEW.title;

    -- Só notificar se há um vendedor identificado
    IF v_seller_id IS NOT NULL THEN
      PERFORM create_notification(
        v_seller_id,
        'Anúncio ocultado',
        'Seu anúncio "' || v_item_title || '" foi ocultado por receber muitas denúncias da comunidade. Entre em contato com o suporte se acredita que isso foi um engano.',
        'warning',
        '/sell-items',
        'sell_item',
        NEW.id
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
```

### Novo trigger: `trigger_notify_seller_on_hide`

```sql
CREATE TRIGGER trigger_notify_seller_on_hide
  AFTER UPDATE OF is_active ON public.sell_items
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_seller_on_sell_item_hidden();
```

## Detalhes da notificação que o vendedor recebe

| Campo | Valor |
|---|---|
| `title` | "Anúncio ocultado" |
| `message` | "Seu anúncio '{título}' foi ocultado por receber muitas denúncias da comunidade. Entre em contato com o suporte se acredita que isso foi um engano." |
| `type` | `warning` → ícone laranja `AlertTriangle` (já mapeado em `Notifications.tsx`) |
| `action_url` | `/sell-items` |
| `related_type` | `sell_item` → ícone roxo `Megaphone` (já mapeado em `Notifications.tsx`) |
| `related_id` | UUID do item ocultado |
| `can_delete` | `true` (padrão) — o vendedor pode limpar depois |

## Arquivo alterado

| Arquivo | Ação |
|---|---|
| `supabase/migrations/[nova].sql` | Cria a função `notify_seller_on_sell_item_hidden` e o trigger `trigger_notify_seller_on_hide` em `sell_items` |

Nenhum arquivo de frontend precisa ser alterado — o sistema de notificações já está completamente preparado para receber e exibir esse tipo de notificação em tempo real.

## Segurança

A função usa `SECURITY DEFINER` (igual à `auto_hide_sell_item_on_reports`) para garantir que possa chamar `create_notification()` e inserir na tabela `notifications` sem depender das permissões do usuário que disparou a ação original. O `search_path` é fixado em `'public'` para evitar ataques de injeção de schema.

## Comportamento esperado após a implementação

1. Usuário A denuncia anúncio do Vendedor B (9ª denúncia) → nada acontece.
2. Usuário C denuncia o mesmo anúncio (10ª denúncia) → `trigger_auto_hide_sell_item` oculta o item.
3. O UPDATE em `sell_items` dispara `trigger_notify_seller_on_hide`.
4. O vendedor B recebe notificação instantânea com ícone laranja de alerta.
5. Se o vendedor B estiver com o app aberto, o toast aparece automaticamente via Realtime.
6. O admin pode restaurar o item pela aba "Denúncias" do painel administrativo (já implementada).
