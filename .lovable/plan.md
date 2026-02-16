
# Remover restricao de 5 dias de conta

## O que sera feito

Remover a validacao que exige que a conta do usuario tenha pelo menos 5 dias para criar um anuncio. Agora qualquer usuario autenticado (com WhatsApp e avatar) podera publicar imediatamente.

## Alteracoes

### Arquivo: `src/pages/CreateSellItem.tsx`

**4 mudancas no mesmo arquivo:**

1. **Remover o estado `accountAgeDays`** (linha 78) e o calculo de idade da conta (linhas 130-135)

2. **Simplificar `isFormValid`** (linhas 194-200): remover a condicao `accountAgeDays >= 5`, mantendo apenas a validacao de imagens e submissao

3. **Remover validacao no `onSubmit`** (linhas 217-225): remover o bloco que verifica `accountAgeDays < 5` e exibe toast de "Conta recente"

4. **Remover alerta visual** (linhas 529-537): remover a variavel `needsMoreDays` e o bloco que mostra "Sua conta precisa ter pelo menos 5 dias"
