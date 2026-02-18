

## Logica de Vencimento do Selo Verificado

### Resumo

Adicionar sistema de vencimento ao selo verificado, salvando data de ativacao e expiracao, mostrando o tempo restante no perfil e diferenciando plano "Free" vs "Verificado".

### O que muda

1. **Banco de dados**: Adicionar colunas `verified_at` e `verified_expires_at` na tabela `profiles`
2. **Webhook**: Quando o pagamento for confirmado, salvar as datas de verificacao (30 dias de duracao)
3. **Edge Function create-verified-payment**: Permitir renovacao quando o selo estiver expirado
4. **Pagina de Perfil**: Mostrar card com status do plano (Free ou Verificado), tempo restante e opcao de renovar
5. **Logica de verificacao**: Considerar `is_verified = true` apenas se `verified_expires_at` ainda nao expirou

### Detalhes

#### 1. Migracao SQL

Adicionar duas colunas na tabela `profiles`:

```sql
ALTER TABLE profiles ADD COLUMN verified_at timestamptz DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN verified_expires_at timestamptz DEFAULT NULL;
```

#### 2. Webhook (misticpay-webhook)

No bloco `verified_badge`, alem de setar `is_verified: true`, salvar:
- `verified_at`: data atual
- `verified_expires_at`: data atual + 30 dias

#### 3. Edge Function (create-verified-payment)

Alterar a verificacao: em vez de bloquear se `is_verified = true`, verificar se o selo ainda esta ativo (nao expirado). Se expirado, permitir nova compra (renovacao).

#### 4. Perfil (/profile)

- Para usuarios verificados: mostrar card com tempo restante (ex: "Expira em 15 dias"), barra de progresso visual e botao de renovar quando proximo do vencimento
- Para usuarios nao verificados: manter o card atual "Obter Selo Verificado"
- Mostrar badge "Plano Free" ou "Plano Verificado" abaixo do nome
- Logica: se `verified_expires_at` passou, tratar como nao verificado e atualizar `is_verified = false` automaticamente

#### 5. Logica de exibicao do selo

Criar um helper que verifica se o usuario esta realmente verificado checando:
- `is_verified === true` E `verified_expires_at > now()`

Se expirado, o selo nao aparece e o usuario ve o card de "Obter Verificado" novamente.

### Secao tecnica

**Arquivos a modificar:**
- `supabase/functions/misticpay-webhook/index.ts` - Adicionar `verified_at` e `verified_expires_at` no update
- `supabase/functions/create-verified-payment/index.ts` - Permitir renovacao de selo expirado
- `src/pages/Profile.tsx` - Adicionar card de status do plano com tempo restante
- `src/hooks/profile/useProfileData.tsx` - Incluir `verified_at` e `verified_expires_at` nos dados

**Migracao SQL:**
- Adicionar colunas `verified_at` e `verified_expires_at` em `profiles`

**Duracao do selo:** 30 dias a partir da data de pagamento confirmado.

