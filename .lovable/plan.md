
# Atualizar cidades disponíveis no sistema

## Mudança
Substituir as cidades disponíveis de **"Caratinga" e "Pederneira"** para **"Caratinga" e "Piedade de Caratinga"** em todos os locais do código.

## Arquivos a modificar

### 1. `src/components/auth/CityMultiSelect.tsx` (linha 5)
- Alterar `AVAILABLE_CITIES` de `["Caratinga", "Pederneira"]` para `["Caratinga", "Piedade de Caratinga"]`

### 2. `src/utils/cityHelpers.ts` (comentários)
- Atualizar os comentários que mencionam "Pederneira" para "Piedade de Caratinga"

### Observação sobre dados existentes no banco
Registros antigos que possuem "Pederneira" no campo `city` continuarão funcionando normalmente pois o filtro de visibilidade usa comparação case-insensitive. Porém, para consistência, seria recomendável atualizar os registros existentes no banco de dados de "Pederneira" para "Piedade de Caratinga" via SQL.
