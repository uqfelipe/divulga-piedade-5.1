
Diagnóstico confirmado com base nos logs e no código atual:

1) O problema principal não está no Auth0 em si, e sim na ponte `auth0-bridge` (Supabase Edge Function).
- Nos logs de Edge/Analytics há várias chamadas `POST /functions/v1/auth0-bridge` retornando **500**.
- Os logs internos mostram repetidamente:
  - `Auth0 bridge: processing login for ...`
  - `Creating new user for ...`
  - `User already exists (race condition), looking up...`
- No banco, `profiles` está vazio (`count = 0`), então o fluxo atual falha quando tenta resolver usuário existente por `profiles.email`.
- Resultado: usuário existe em Auth0 e em `auth.users`, mas a bridge retorna 500 sem sessão Supabase, e o app mantém `user = null`.

2) O comportamento bate com a documentação do Auth0 para SPA:
- O SDK do Auth0 (`isAuthenticated`) só garante sessão Auth0.
- Como vocês usam um fluxo customizado (Auth0 ➜ bridge ➜ sessão Supabase), essa bridge precisa ser **idempotente** e tolerante a “usuário já existe”.
- O erro atual quebra exatamente essa etapa de troca de sessão.

3) Há um segundo problema no frontend:
- `setBridgeCalled(true)` acontece antes do sucesso real do bridge.
- Se a bridge falhar uma vez (500), o flag fica marcado e pode bloquear nova tentativa de forma indevida naquela sessão.

Plano de correção (implementação):

Fase 1 — Corrigir a Edge Function `auth0-bridge` para fluxo idempotente
Arquivo: `supabase/functions/auth0-bridge/index.ts`

- Remover a dependência de `profiles` como fonte primária para descobrir se usuário já existe.
- Novo fluxo:
  1. Validar token Auth0.
  2. Tentar `admin.createUser(...)`.
  3. Se erro for `email_exists`, **não falhar**; continuar o fluxo.
  4. Gerar link (`generateLink`) e verificar OTP (`verifyOtp`) normalmente.
  5. Obter `supabaseUserId` de `sessionData.session.user.id` (fonte confiável).
  6. Garantir perfil mínimo em `profiles` com `upsert` por `id` (name/email/avatar), sem sobrescrever campos de perfil já preenchidos desnecessariamente.
- Adicionar logs claros para cada etapa e para retorno de erro final (incluindo motivo).
- Resultado esperado: login funciona mesmo para usuários já existentes sem depender de `profiles.email`.

Fase 2 — Ajustar robustez no `AuthContext`
Arquivo: `src/contexts/AuthContext.tsx`

- Alterar o controle do “bridge já chamado” para marcar sucesso **somente após** `setSession` concluído com sucesso.
- Se `auth0-bridge` falhar ou `setSession` falhar:
  - limpar o flag de bridge para permitir nova tentativa.
- Manter mutex (`bridgeInProgressRef`) para evitar concorrência.
- Preservar o check de sessão existente antes de invocar bridge.
- Opcional de robustez: guardar flag por `sub` (usuário Auth0) para evitar colisão entre contas diferentes na mesma sessão de navegador.

Fase 3 — Verificação de configuração Auth0 (checklist)
Sem alterar código nesta fase, apenas validar no Dashboard Auth0:
- Allowed Callback URLs
- Allowed Logout URLs
- Allowed Web Origins
incluindo a origem do preview atual e a origem final de produção quando houver.

Observação: isso não explica o 500 atual, mas evita problemas de sessão Auth0 em refresh/silent auth.

Fase 4 — Validação end-to-end e evidências de sucesso
Teste funcional completo:
1. Login com usuário já existente (o caso que hoje falha).
2. Confirmar que o header sai de “Fazer Login” para usuário autenticado.
3. Refresh da página e confirmar permanência da sessão.
4. Logout e novo login.

Validação por logs:
- `auth0-bridge` deve retornar `POST 200` (não 500).
- Sem sequência repetida de erro “already exists + profile not found”.
- Idealmente uma chamada efetiva por tentativa de login, sem rajada concorrente.

Arquivos que serão alterados:
- `supabase/functions/auth0-bridge/index.ts`
- `src/contexts/AuthContext.tsx`

Risco principal e mitigação:
- Risco: sobrescrever dados de perfil no `upsert`.
- Mitigação: inserir/atualizar apenas campos mínimos quando ausentes (não forçar overwrite de perfil já editado pelo usuário).
