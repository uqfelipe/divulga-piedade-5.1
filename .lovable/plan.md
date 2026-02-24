
## Corrigir erro ao salvar configuracoes de "Anuncios Gratuitos"

### Problema
Ao desativar/ativar o toggle de "Anuncios Gratuitos" e clicar em "Salvar Configuracoes", o sistema mostra "Erro ao salvar" sem detalhes. Isso acontece porque:
- A mensagem de erro e generica demais — nao mostra o motivo real da falha
- A RLS policy da tabela `app_settings` exige role `admin` via `has_role(auth.uid(), 'admin')`, que depende de uma sessao Supabase valida

### Solucao

1. **Melhorar tratamento de erro no `AdminSettings.tsx`**
   - Mostrar o erro real retornado pelo Supabase no toast (ex: "row-level security policy violation")
   - Adicionar verificacao de sessao antes de salvar — se nao ha sessao ativa, orientar o usuario a fazer login novamente

2. **Adicionar log de debug**
   - Logar o erro completo no console para facilitar diagnostico futuro

### Detalhes tecnicos

Arquivo: `src/components/admin/AdminSettings.tsx`

Alteracoes na funcao `handleSave`:
- Antes de salvar, verificar se ha sessao Supabase ativa (`supabase.auth.getSession()`)
- Se nao houver sessao, mostrar toast com "Sessao expirada. Faca login novamente."
- No caso de erro do update, exibir `error.message` no toast em vez de mensagem generica
- Adicionar `logger.error` com detalhes completos do erro

### Resultado esperado
- O admin vera uma mensagem clara sobre o que esta impedindo a operacao
- Se for problema de sessao, sera orientado a fazer login novamente
- Se for outro erro, a mensagem especifica aparecera no toast
