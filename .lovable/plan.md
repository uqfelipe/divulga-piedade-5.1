

# Corrigir motoristas nao aparecendo por causa do filtro de cidade

## Problema
Os motoristas no banco de dados tem `city = "Piedade"`, mas o usuario logado tem as cidades `["Pederneira", "Caratinga", "Piedade de Caratinga"]`. O filtro `shouldShowByCity` compara as strings e "Piedade" nao bate com nenhuma das cidades do usuario, entao todos os motoristas sao ocultados.

## Causa Raiz
1. Os motoristas existentes foram cadastrados com `city = "Piedade"` em vez de `"Piedade de Caratinga"`
2. A coluna `city` na tabela `drivers` e do tipo `text` (nao `jsonb` como em `profiles` e `business_profiles`), o que limita a flexibilidade

## Solucao

### 1. Migration SQL - Corrigir dados existentes e padronizar coluna
- Atualizar os motoristas que tem `city = 'Piedade'` para `city = 'Piedade de Caratinga'`
- Isso garante que o filtro funcione corretamente

```sql
UPDATE drivers
SET city = 'Piedade de Caratinga'
WHERE city = 'Piedade';
```

### 2. Nenhuma alteracao de codigo necessaria
O filtro `shouldShowByCity` e o `parseCityFromDb` ja tratam strings simples (text) corretamente, convertendo para array de uma cidade. Basta que o valor da cidade bata com uma das cidades do usuario.

## Arquivos Modificados
1. Nova migration SQL (corrigir dados dos motoristas)

## Observacao
Como a coluna `city` dos motoristas e `text` (nao `jsonb`), cada motorista so pode ter uma cidade de atuacao. Se no futuro quiser que motoristas atuem em multiplas cidades, sera necessario converter a coluna para `jsonb` (como ja e em `profiles` e `business_profiles`).

