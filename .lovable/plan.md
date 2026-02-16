

# Adicionar Logs Detalhados no Webhook MisticPay

## Objetivo
Melhorar a rastreabilidade de cada etapa do webhook para facilitar o debug de pagamentos no painel de logs do Supabase.

## Alteracoes no arquivo `supabase/functions/misticpay-webhook/index.ts`

1. **Log de entrada com timestamp e metodo HTTP**: Registrar o metodo, headers relevantes e IP ao receber a requisicao

2. **Log estruturado por etapa**:
   - `[WEBHOOK:RECEIVED]` - Dados brutos recebidos com timestamp
   - `[WEBHOOK:VALIDATION]` - Resultado da validacao dos campos obrigatorios
   - `[WEBHOOK:SKIP]` - Quando ignora webhook nao-completo, incluindo todos os campos recebidos
   - `[WEBHOOK:SEARCH]` - Antes e depois de buscar o pagamento no banco, incluindo o transactionId usado na query
   - `[WEBHOOK:PAYMENT_FOUND]` - Dados do pagamento encontrado (id, user_id, amount, created_at)
   - `[WEBHOOK:UPDATE]` - Resultado da atualizacao do status do pagamento
   - `[WEBHOOK:CREATE_ITEM]` - Dados do sell item sendo criado
   - `[WEBHOOK:ITEM_CREATED]` - Sucesso na criacao do item
   - `[WEBHOOK:ITEM_ERROR]` - Erro detalhado na criacao do item
   - `[WEBHOOK:NOTIFICATION]` - Resultado do envio da notificacao
   - `[WEBHOOK:DONE]` - Conclusao com tempo total de processamento

3. **Medicao de tempo**: Adicionar `performance.now()` no inicio e fim para medir duracao total do processamento

4. **Log de erro melhorado**: No catch, incluir stack trace e dados parciais disponiveis para contexto

