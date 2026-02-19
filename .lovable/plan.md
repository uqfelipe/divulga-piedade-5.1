
# Mover Auto-ocultação de Denúncias para o Backend

## Problema Atual

A lógica de auto-ocultação em `useSellItemReport.ts` tem dois problemas críticos de segurança:

1. **Qualquer usuário pode manipulá-la**: com a chave anon pública do Supabase, um usuário mal-intencionado pode fazer um `UPDATE` direto em `sell_items` sem passar pelo hook do React.
2. **Corrida de dados (race condition)**: dois usuários que denunciam simultaneamente podem fazer a contagem errada — cada um conta independentemente e nenhum chega a 10.

## Solução: Trigger SQL no Banco de Dados

A abordagem mais segura e eficiente é um **trigger PostgreSQL** que dispara automaticamente após cada inserção na tabela `sell_item_reports`. O trigger:

- Roda **no lado do servidor** (banco de dados), sem passar pelo cliente
- É **atômico** — acontece dentro da mesma transação do INSERT, sem race conditions
- Não depende de nenhuma chave de API exposta
- É **mais simples** que uma Edge Function (sem HTTP, sem deploy, sem cold start)

## O que será feito

### 1. Migration SQL — Criar a função e o trigger

Será criada uma migration com dois objetos SQL:

**Função** `auto_hide_sell_item_on_reports()`:
```sql
CREATE OR REPLACE FUNCTION public.auto_hide_sell_item_on_reports()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_report_count INTEGER;
BEGIN
  -- Contar total de denúncias para este item
  SELECT COUNT(*) INTO v_report_count
  FROM public.sell_item_reports
  WHERE sell_item_id = NEW.sell_item_id;

  -- Se atingiu 10+ denúncias, ocultar o item automaticamente
  IF v_report_count >= 10 THEN
    UPDATE public.sell_items
    SET is_active = false
    WHERE id = NEW.sell_item_id
      AND is_active = true; -- só atualiza se ainda estiver ativo (evita UPDATE desnecessário)
  END IF;

  RETURN NEW;
END;
$$;
```

**Trigger** na tabela `sell_item_reports`:
```sql
CREATE TRIGGER trigger_auto_hide_sell_item
AFTER INSERT ON public.sell_item_reports
FOR EACH ROW
EXECUTE FUNCTION public.auto_hide_sell_item_on_reports();
```

### 2. Limpeza do Frontend — `useSellItemReport.ts`

Remover o bloco inteiro de código que:
- Faz o `count` de reports após o INSERT
- Faz o `UPDATE` condicional em `sell_items`

O hook passará a ser responsável **apenas** por:
1. Verificar autenticação
2. Checar se o usuário já denunciou
3. Inserir o report
4. Exibir o toast de confirmação

O resultado será um hook muito mais simples, limpo e sem lógica de negócio no cliente.

## Fluxo após a mudança

```
Usuário clica "Denunciar"
        ↓
useSellItemReport.ts
  → Verifica login
  → Verifica duplicata
  → INSERT em sell_item_reports
  → Toast de confirmação
        ↓
[Banco de dados automaticamente]
  Trigger dispara após INSERT
  → Conta total de reports
  → Se >= 10: UPDATE sell_items SET is_active = false
```

## Arquivos que serão alterados

| Arquivo | Ação |
|---|---|
| `supabase/migrations/[nova].sql` | Criado com a função e o trigger |
| `src/hooks/useSellItemReport.ts` | Removidas as linhas de count + update |

## Segurança

- A função usa `SECURITY DEFINER` — executa com privilégios do dono da função (postgres), não do usuário autenticado
- O usuário **não pode mais** executar esse UPDATE diretamente pelo cliente
- RLS na tabela `sell_items` continua intacta para todas as outras operações
