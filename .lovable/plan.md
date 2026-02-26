
Objetivo
- Corrigir definitivamente o erro `permission denied for table news` ao editar/excluir notícias e deixar o fluxo do Admin com feedback confiável.

Diagnóstico confirmado
1) Causa raiz principal (banco):
- A tabela `public.news` está com ACL apenas de leitura para `authenticated`:
  - `relacl`: `authenticated=r`
- Isso bloqueia `UPDATE/DELETE` (e também `INSERT`) antes mesmo da RLS.
- Por isso o erro mostrado é de permissão de tabela (não de policy): `permission denied for table news`.

2) RLS da `news` já está correta:
- As policies atuais estão `PERMISSIVE` e contemplam:
  - `news_admin_all` (admin)
  - `news_moderator_update/delete/select`
  - `news_author_update/delete`
  - `news_journalist_insert`
- Ou seja: a regra de segurança está ok; o que falta é privilégio SQL de escrita.

3) Problema secundário na UI Admin:
- Em `src/components/admin/AdminNews.tsx`, ações de update/delete não checam `error` retornado pelo Supabase.
- Resultado: pode mostrar sucesso indevido ou esconder a causa real.

Escopo da correção
1) Ajuste de permissões SQL (migração)
- Criar nova migration para conceder escrita controlada por RLS:
  - `GRANT INSERT, UPDATE, DELETE ON TABLE public.news TO authenticated;`
- Manter `SELECT` como já está para `anon/authenticated`.
- Não alterar políticas de role em `profiles/users` (segurança preservada; roles continuam em `user_roles`).

2) Correção de feedback no AdminNews
- Arquivo: `src/components/admin/AdminNews.tsx`
- Melhorias:
  - Em `toggleActive` e `handleDelete`, capturar `{ error }`.
  - Exibir `toast.error` quando houver falha.
  - Exibir `toast.success` apenas quando operação realmente concluir.
  - Adicionar log técnico (`logger.error`) para diagnóstico.
  - Opcional: estado de loading por ação para evitar clique duplo.

3) (Opcional, recomendado) Mensagem mais clara para falta de permissão
- Arquivo: `src/hooks/useNews.tsx` (onError de `updateNews` / `deleteNews`)
- Padronizar texto para casos de permissão:
  - Ex.: “Sem permissão para editar/excluir esta notícia. Verifique se sua conta é admin/moderador ou autora da notícia.”
- Isso reduz confusão quando o usuário não tem role necessária.

Sequência de implementação
1. Criar migration de GRANT em `supabase/migrations/...sql`.
2. Ajustar tratamento de erro/sucesso no `AdminNews.tsx`.
3. (Opcional) Melhorar mensagens no `useNews.tsx`.
4. Validar manualmente no preview com conta admin.

Validação (passo a passo)
1) Como admin:
- Ir em `/admin` → aba Notícias.
- Editar uma notícia existente e salvar.
- Excluir uma notícia.
- Resultado esperado: sem erro de “permission denied”, alterações persistidas.

2) Como usuário sem role admin/mod:
- Tentar editar notícia que não é de autoria.
- Resultado esperado: bloqueio por regra de acesso (erro amigável), sem falso sucesso.

3) Regressão:
- Listagem pública de notícias continua normal (`SELECT` não afetado).
- Criação por jornalista continua funcionando.

Riscos e mitigação
- Risco: conceder escrita a `authenticated` parecer amplo.
  - Mitigação: RLS já restringe quem realmente pode alterar/deletar.
- Risco: usuário testar com conta sem role admin.
  - Mitigação: feedback claro na UI e validação de role no fluxo de teste.

Observação importante para seu teste
- A conta `felipe@my.com` atualmente está sem registro em `user_roles`; então ela não terá privilégios administrativos, mesmo após correção de GRANT.
- Se você quer usar essa conta no painel admin, podemos incluir um passo separado para atribuir role `admin` via `user_roles` (de forma segura).
