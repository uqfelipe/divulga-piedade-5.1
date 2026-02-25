
Objetivo
- Corrigir o fluxo de “completar perfil social” para que WhatsApp, cidade e foto sejam realmente salvos no banco após login Google/Apple.
- Garantir que, se o usuário já tiver foto (ex.: foto do Google), ela seja mantida por padrão e só mude se ele escolher trocar.

Diagnóstico encontrado
- O upload da foto está acontecendo no Storage (há arquivos novos no bucket `avatars`), então o problema não é upload.
- Em pelo menos um caso real, existe usuário em `auth.users` sem linha correspondente em `public.profiles`.
- Quando isso acontece, a tela `CompleteSocialProfile` faz `update` em `profiles` com `.eq("id", user?.id)`, mas sem linha para atualizar o Supabase retorna “sem erro” e nada é persistido.
- Resultado prático: usuário clica em salvar, parece que foi, mas cidade/whatsapp/avatar_url não entram em `profiles`.

Plano de implementação

1) Fortalecer criação/garantia de profile no login social (backend)
- Arquivo: `supabase/functions/auth0-bridge/index.ts`
- Ajustar a lógica para sempre garantir perfil mínimo em `profiles` para o `supabaseUserId`:
  - Se não existir profile: inserir com `id`, `name`, `email`, `avatar_url` (quando houver), `sign_up_method`.
  - Se existir: atualizar apenas campos seguros/necessários, sem sobrescrever avatar manual existente.
- Manter regra de preservação:
  - `avatar_url` só é preenchido automaticamente quando estiver vazio.
  - Nunca substituir foto já existente por padrão.
- Benefício: evita novos usuários sociais órfãos (sem profile) no futuro.

2) Tornar o `CompleteSocialProfile` resiliente quando profile não existir
- Arquivo: `src/pages/CompleteSocialProfile.tsx`
- Ajustar fonte do avatar existente:
  - considerar `profile?.avatar_url` **ou** `user?.avatarUrl` (vindo do login social).
- Regra de obrigatoriedade da foto:
  - Só exigir upload se **não houver** foto nem no profile nem no avatar social.
- Ajustar salvamento:
  - Antes de salvar, verificar se profile existe.
  - Se não existir: criar (`insert`) com dados mínimos obrigatórios + campos preenchidos no formulário.
  - Se existir: atualizar (`update`) normalmente.
- Preservação da foto:
  - Se usuário já tem foto e não escolheu novo arquivo, manter a atual.
  - Só trocar foto quando `avatarFile` novo for selecionado.
- Evitar falso sucesso:
  - validar resultado da operação (não apenas ausência de `error`) para não mostrar “salvo” quando nenhum registro foi alterado.

3) Alinhar verificação de perfil incompleto com cenário sem row em profiles
- Arquivo: `src/contexts/AuthContext.tsx`
- Manter o redirecionamento para `/complete-social-profile`, mas tratar explicitamente quando `profileCheck` vier `null`:
  - considerar como “perfil incompleto” e seguir fluxo de completar.
- Opcional de robustez: centralizar helper de “perfil completo” para reduzir duplicação e inconsistência entre os 3 pontos onde essa checagem é feita.

4) Regras de negócio que serão garantidas
- Se já existe foto do usuário: ela permanece.
- Se usuário quiser trocar foto: pode enviar nova e substituir.
- Cidade e WhatsApp passam a persistir mesmo quando faltava linha em `profiles`.
- Fluxo Google e Apple ficam consistentes.

5) Validação após implementação (E2E)
- Caso A: usuário social novo sem profile
  - login Google/Apple → completar perfil → salvar → confirmar em `profiles` (`city`, `whatsapp`, `avatar_url`).
- Caso B: usuário social com foto já existente
  - abrir completar perfil → não exigir upload de foto → salvar cidade/whatsapp → foto original mantida.
- Caso C: usuário com foto existente decide trocar
  - enviar nova foto → salvar → `avatar_url` atualizado.
- Caso D: regressão
  - cadastro/login por e-mail continua funcionando como antes.

Seção técnica (resumo de causa raiz)
- Causa principal: inconsistência entre `auth.users` e `public.profiles` para alguns usuários sociais.
- Efeito colateral: `update` no frontend sem linha alvo em `profiles` gera operação sem erro e sem persistência.
- Correção definitiva: garantir profile no backend (`auth0-bridge`) + fallback seguro no frontend (`CompleteSocialProfile`).
