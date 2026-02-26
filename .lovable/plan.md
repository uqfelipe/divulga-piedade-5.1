
# Corrigir pagamento do Selo Verificado aparecendo em "Meus Anuncios"

## Problema
Quando o usuario clica em "Obter Selo Verificado" no perfil, o sistema cria um registro de pagamento na tabela `sell_item_payments` com `sell_item_data: { type: "verified_badge" }`. A pagina `/my-sell-items` busca TODOS os pagamentos pendentes do usuario sem filtrar por tipo, fazendo com que o pagamento do selo verificado apareca como um anuncio pendente com "Anuncio sem titulo" e "Taxa: R$ 69,90".

## Causa Raiz
A funcao `fetchPendingPayments` em `MySellItems.tsx` (linha 82-105) busca todos os registros da tabela `sell_item_payments` com `status = 'pending'`, sem excluir pagamentos do tipo `verified_badge`.

## Solucao

### Arquivo: `src/pages/MySellItems.tsx`
Adicionar um filtro apos buscar os pagamentos pendentes para excluir os que tem `sell_item_data.type === "verified_badge"`. Isso sera feito filtrando os resultados no lado do cliente, adicionando uma linha apos o fetch:

```typescript
// Dentro de fetchPendingPayments, apos obter os dados:
const filtered = (data || []).filter(
  (p: any) => (p.sell_item_data as any)?.type !== 'verified_badge'
);
```

O restante da logica (deduplicacao por titulo, etc.) continua inalterada, apenas operando sobre a lista ja filtrada.

### Nenhuma outra alteracao necessaria
- A pagina `/verificado-pagamento` continua funcionando normalmente pois busca seus pagamentos de forma independente
- O webhook de confirmacao do MisticPay nao e afetado
