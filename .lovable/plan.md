
# Corrigir erro intermitente "Ops! Algo deu errado"

## Problema

O ErrorBoundary esta capturando erros nao tratados que acontecem esporadicamente. Apos analise detalhada, identifiquei **3 causas provaveis**:

### 1. Falha ao carregar chunks (lazy loading)
O `lazyWithRetry` em `src/routes/index.tsx` tenta 3 vezes carregar cada pagina. Se a rede estiver instavel (WiFi fraco, 3G, etc.), todas as 3 tentativas falham e o erro propaga para o ErrorBoundary, exibindo a tela de "Ops! Algo deu errado" sem opcao de tentar novamente de forma inteligente.

### 2. Crash em `isBusinessOpen` (src/lib/utils.ts)
Na linha 25, o codigo usa `formatInTimeZone(now, saoPauloTimeZone, 'i')` que retorna dia ISO (1=Segunda, 7=Domingo), mas subtrai 1 e mapeia para um array que comeca com `sunday` no indice 0. Resultado: **todos os dias da semana ficam deslocados em 1 posicao** (segunda mapeia para domingo, terca para segunda, etc.).

Alem disso, na linha 48, `open.split(':')` pode crashar se o campo `open` no banco for um booleano `true` em vez de uma string como "08:00". Esse erro propagaria durante o render e seria capturado pelo ErrorBoundary.

### 3. ErrorBoundary sem recuperacao inteligente
O ErrorBoundary atual so oferece "Voltar para pagina inicial" ou "Recarregar". Nao tenta recuperar automaticamente de erros de carregamento de chunks nem distingue tipos de erro.

## Correcoes

### Arquivo 1: `src/lib/utils.ts` - Corrigir `isBusinessOpen`

- Corrigir o mapeamento de dia da semana: `'i'` retorna 1-7 (ISO), precisa converter para 0-6 onde 0=domingo
- Adicionar validacao defensiva: verificar se `open` e `close` sao strings antes de chamar `.split()`
- Envolver toda a funcao em try/catch para nunca crashar o render

### Arquivo 2: `src/routes/index.tsx` - Melhorar `lazyWithRetry`

- Aumentar retries de 3 para 4
- Quando todas as tentativas falham, retornar um componente de fallback em vez de rejeitar a Promise (isso evita que o ErrorBoundary seja acionado por falha de rede)
- O componente fallback mostra "Erro ao carregar pagina" com botao "Tentar novamente" que recarrega

### Arquivo 3: `src/components/ErrorBoundary.tsx` - Melhorar recuperacao

- Detectar erros de carregamento de chunk (mensagem contem "Loading chunk" ou "Failed to fetch dynamically imported module")
- Para erros de chunk: tentar `window.location.reload()` automaticamente na primeira vez
- Adicionar contador de tentativas para evitar loop infinito de reload
- Melhorar a mensagem exibida ao usuario com mais contexto

## Detalhes tecnicos

### Correcao do dia da semana em `isBusinessOpen`:

```text
Antes (bugado):
  i=1 (Segunda) -> 1-1=0 -> dayNames[0]='sunday'  (ERRADO)
  i=7 (Domingo) -> 7-1=6 -> dayNames[6]='saturday' (ERRADO)

Depois (correto):
  i=1 (Segunda) -> (1 % 7)=1 -> dayNames[1]='monday'  (CORRETO)
  i=7 (Domingo) -> (7 % 7)=0 -> dayNames[0]='sunday'   (CORRETO)
```

### Fallback para lazy loading:

Em vez de rejeitar a Promise quando todas as tentativas falham, o `lazyWithRetry` vai resolver com um componente que exibe uma mensagem de erro amigavel com botao de retry. Isso impede que o ErrorBoundary seja acionado por problemas de rede.

### ErrorBoundary com auto-recovery:

O ErrorBoundary vai detectar erros de chunk loading e automaticamente recarregar a pagina uma vez. Um flag em `sessionStorage` impede loops infinitos de reload.
