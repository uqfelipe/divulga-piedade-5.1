
Objetivo
Corrigir dois problemas no fluxo de exclusão de usuário:
1) erro “Sessão expirada” ao admin tentar excluir;
2) exclusão parcial (dados órfãos permanecendo no banco/storage).

Diagnóstico feito no projeto
- O frontend do admin está lendo token de `window.__getAuth0Token` em `src/components/admin/AdminUsers.tsx`, mas essa função global não é definida em nenhum lugar do código atual.
- O mesmo padrão quebrado existe em `src/hooks/profile/useAccountActions.tsx` (autoexclusão).
- A Edge Function `admin-delete-user` ainda tenta apagar tabelas legadas que não existem mais (`post_reports`, `poll_votes`, `post_reactions`, `post_comments`, `posts`), gerando erros parciais.
- A função não remove alguns dados reais que hoje pertencem ao usuário, especialmente:
  - `advertisements.user_id`
  - `business_profiles.user_id`
  - `drivers.user_id`
- A função hoje retorna `success: true` mesmo com erros no array `errors`, então o frontend mostra sucesso mesmo quando ficou lixo de dados.
- Evidência no banco: existem órfãos (ex.: `business_profiles`, `advertisements`, `drivers`, `sell_items`, `notifications`, `game_scores`, `account_recovery`) de usuários já removidos de `profiles` e `auth.users`.

Implementação proposta

1) Corrigir autenticação no frontend (eliminar “Sessão expirada” falsa)
Arquivos:
- `src/components/admin/AdminUsers.tsx`
- `src/hooks/profile/useAccountActions.tsx`

Ações:
- Remover dependência de `window.__getAuth0Token`.
- Usar `supabase.functions.invoke(...)` diretamente (o client já envia JWT da sessão Supabase quando disponível).
- Tratar erro de sessão real com mensagem clara (ex.: “Sua sessão expirou, faça login novamente”).
- No admin, exibir retorno detalhado quando a exclusão vier com falha parcial (se houver).

2) Reescrever a lógica de exclusão para refletir o schema atual
Arquivo:
- `supabase/functions/admin-delete-user/index.ts`

Ações:
- Manter validação server-side de admin via `user_roles` (sem qualquer confiança no cliente).
- Remover etapas de tabelas inexistentes.
- Incluir exclusão explícita de tabelas atuais faltantes:
  - `advertisements` por `user_id`
  - `drivers` por `user_id`
  - `business_profiles` por `user_id`
- Manter limpeza de:
  - `sell_item_payments`, `sell_item_reports`, `review_likes`, `notifications`, `user_favorites`, `pinned_drivers`, `game_scores`, `sell_items` (`user_id` e `seller_id`), `news`, `account_recovery`, `user_roles`, `profiles`, `auth.users`.
- Preservar e melhorar limpeza de ratings JSONB em `business_profiles` e `drivers`.
- Melhorar limpeza de storage:
  - continuar em `avatars`, `profile-covers`, `posts-images`
  - adicionar remoção orientada por URL/path para ativos de `business-images`, `product-images`, `driver-documents`, `advertisement-images` quando encontrados nos registros do usuário.
- Alterar resposta da função:
  - `success = false` quando houver erro relevante;
  - retornar status HTTP compatível (falha parcial não pode parecer sucesso total).

3) Alinhar autoexclusão com a mesma robustez
Arquivo:
- `supabase/functions/delete-user-account/index.ts`

Ações:
- Aplicar o mesmo padrão de limpeza abrangente (paridade com admin-delete-user).
- Garantir consistência entre “admin deleta usuário” e “usuário deleta própria conta”.

4) Backfill de órfãos já existentes (dados antigos)
Arquivo novo:
- `supabase/migrations/<timestamp>_cleanup_orphan_user_data.sql`

Ações:
- Criar migração para remover registros órfãos em tabelas com `user_id`/`seller_id`/`author_id`/`reporter_id` sem correspondente em `profiles`.
- Escopo inicial seguro: `advertisements`, `business_profiles`, `drivers`, `sell_items`, `notifications`, `game_scores`, `account_recovery` (e outras detectadas na auditoria).
- Isso corrige o “passado” além de corrigir o fluxo futuro.

Sequência de execução
1. Ajustar frontend (invoke + mensagens corretas).
2. Atualizar `admin-delete-user`.
3. Atualizar `delete-user-account`.
4. Criar migração de limpeza de órfãos.
5. Validar fluxo completo e revisar logs da função.

Validação (fim a fim)
- Teste 1 (admin):
  - logar como admin;
  - excluir usuário com dados (perfil + anúncios + comércio + motorista, se houver);
  - confirmar: usuário some de `/admin`, não consegue logar, e dados relacionados somem das listagens públicas.
- Teste 2 (sessão):
  - simular sessão inválida;
  - confirmar mensagem correta de re-login (sem falso positivo).
- Teste 3 (integridade):
  - verificar retorno da função sem mascarar erro parcial.
- Teste 4 (autoexclusão):
  - repetir fluxo de exclusão pelo próprio usuário e validar o mesmo nível de limpeza.

Riscos e mitigação
- Risco: apagar dados além do alvo.
  - Mitigação: filtros estritos por `targetUserId`, ordem de exclusão definida e validação de admin no backend.
- Risco: sobrar arquivos no storage por path heterogêneo.
  - Mitigação: remoção por folder + extração de path a partir das URLs salvas.
- Risco: regressão silenciosa.
  - Mitigação: resposta estruturada de erro + validação e2e + checagem de logs da Edge Function.

Resultado esperado
- O erro “Sessão expirada” deixa de ocorrer por causa de token getter inexistente.
- Exclusão administrativa passa a ser de fato completa no modelo atual de dados.
- O sistema deixa de reportar sucesso quando houver falha parcial.
- Dados órfãos antigos também são saneados via migração.
