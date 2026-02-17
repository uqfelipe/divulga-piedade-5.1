

## Corrigir erro "Cannot coerce the result to a single JSON object" ao abrir comercio favorito

### Causa do problema
O comercio "Ayra Açaiteria" tem a assinatura expirada (`data_expirar: 2026-01-12`), por isso nao aparece na view `business_profiles_public`. Quando o hook `useBusinessProfile` faz a consulta com `.single()` e nenhuma linha e retornada, o Supabase lanca o erro "Cannot coerce the result to a single JSON object".

### Solucao
Trocar `.single()` por `.maybeSingle()` no hook `useBusinessProfile` e tratar o caso de resultado vazio com uma mensagem amigavel (ex: "Comercio nao encontrado ou com assinatura expirada").

### Alteracao

**Arquivo: `src/hooks/useBusinessProfile.tsx`**
- Linha ~100: trocar `.single()` por `.maybeSingle()`
- Isso fara com que, quando o comercio nao existir na view (por estar expirado ou oculto), o hook retorne `null` em vez de lancar excecao, e a tela exibira a mensagem "Negocio nao encontrado" que ja existe no codigo.
