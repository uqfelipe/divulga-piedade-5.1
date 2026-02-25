

## Corrigir salvamento de cidade como JSON array no cadastro por e-mail

### Problema
A coluna `city` agora e `jsonb`, mas o fluxo de cadastro por e-mail envia a cidade como string simples (ex: `"Caratinga, Pederneira"`). O trigger `handle_new_user()` insere essa string diretamente no campo jsonb, resultando em `NULL` ou em um valor incorreto.

### Mudancas necessarias

**1. Frontend: enviar cidade como JSON array (nao como string)**
- Arquivo: `src/components/auth/EmailLoginForm.tsx`
  - Linha 90: trocar `selectedCities.join(", ")` por `JSON.stringify(selectedCities)` para enviar `'["Caratinga","Pederneira"]'` no metadata
- Arquivo: `src/contexts/AuthContext.tsx`
  - Nenhuma mudanca necessaria, pois ja repassa o valor de `city` direto para `metadata`

**2. Trigger do banco: converter texto para jsonb array**
- Arquivo: migracao SQL para atualizar `handle_new_user()`
  - O campo `city` vindo de `raw_user_meta_data->>'city'` e sempre texto
  - Precisa fazer parse: se o texto parecer um JSON array (comeca com `[`), converter com `::jsonb`; senao, transformar em array JSON a partir de texto separado por virgula
  - Usar logica: `CASE WHEN city_text LIKE '[%' THEN city_text::jsonb ELSE to_jsonb(string_to_array(city_text, ',')) END`

### Detalhamento tecnico

**`EmailLoginForm.tsx` (linha 90)**
```typescript
// DE:
const cityString = selectedCities.join(", ");
// PARA:
const cityString = JSON.stringify(selectedCities);
```

**Migracao SQL - atualizar `handle_new_user()`**
```sql
-- Extrair city como texto e converter para jsonb array
DECLARE
  v_city_text TEXT;
  v_city_jsonb JSONB;
BEGIN
  v_city_text := NULLIF(TRIM(new.raw_user_meta_data->>'city'), '');
  IF v_city_text IS NOT NULL THEN
    IF v_city_text LIKE '[%' THEN
      v_city_jsonb := v_city_text::jsonb;
    ELSE
      v_city_jsonb := to_jsonb(
        array(SELECT TRIM(x) FROM unnest(string_to_array(v_city_text, ',')) AS x WHERE TRIM(x) != '')
      );
    END IF;
  END IF;
  -- usar v_city_jsonb no INSERT
END;
```

**3. Arquivos a alterar**
- `src/components/auth/EmailLoginForm.tsx` - enviar cidade como JSON stringificado
- Migracao SQL - atualizar funcao `handle_new_user()` para converter para jsonb

### Resultado esperado
- Cadastro por e-mail salva `city` como `["Caratinga", "Pederneira"]` (jsonb array)
- Retrocompativel com valores antigos em texto separado por virgula
- Login social tambem funciona corretamente via o mesmo trigger

