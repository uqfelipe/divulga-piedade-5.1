
Objetivo: eliminar o loop em que o Google “faz login” no Auth0, volta para `/?code=...&state=...`, mas a UI continua em “Entrar”.

1) Diagnóstico baseado no que encontrei no código e logs
- O sintoma principal (URL com `code`/`state` ficando na barra) indica que o `handleRedirectCallback` do Auth0 SDK não está concluindo com sucesso.
- O `AuthContext` só chama a Edge Function `auth0-bridge` quando `isAuthenticated === true`.  
  Nos logs de Edge Functions, não há chamadas reais recentes ao `auth0-bridge` (só a chamada manual de teste), então a falha acontece antes da ponte Supabase.
- O projeto hoje esconde erros de auth em produção:
  - `logger.error(...)` só loga em `development` (`src/utils/logger.ts`).
  - Quando o Auth0 falha, o usuário não recebe feedback visual.
- Existe um ponto frágil no fluxo:
  - Se `auth_bridge_ok_${sub}` estiver marcado e a sessão Supabase não existir, o código atual não tenta recuperar com nova chamada da bridge; apenas finaliza loading e mantém usuário nulo.

Do I know what the issue is?
- Sim, com alta confiança: o callback Auth0 está falhando/interrompendo antes da criação da sessão Supabase (provável perda de transação PKCE/state em navegador/host), e o app não tem fallback/observabilidade suficientes para se auto-recuperar ou mostrar o erro real.

2) Plano de correção (implementação)
- Arquivo: `src/App.tsx`
  - Fortalecer `Auth0Provider` para transações de callback:
    - habilitar `useCookiesForTransactions` (em vez de depender só de sessionStorage para transação).
    - definir `cookieDomain` para produção (`.divulgacaratinga.com`) de forma condicional (não aplicar em preview/local).
    - manter `redirect_uri` canônico.
  - Resultado esperado: menor chance de `invalid_state`/`missing_transaction` em cenários com redirecionamento, múltiplas abas, extensões e variações de host.

- Arquivo: `src/contexts/AuthContext.tsx`
  - Melhorar tratamento de erro Auth0 em produção:
    - quando `auth0Error` existir, limpar parâmetros sensíveis da URL (`code`, `state`) e redirecionar com mensagem legível (query param), em vez de “falhar silenciosamente”.
    - registrar erro crítico com `console.error` (somente para falha auth), não apenas `logger`.
  - Adicionar recuperação automática:
    - no bloco `isBridgeCalled === true` + sessão Supabase ausente, limpar flag e reexecutar bridge 1 vez (retry controlado).
  - Adicionar timeout defensivo para callback:
    - se URL contém `code/state` por X segundos sem autenticar, acionar fallback para login com mensagem de erro clara.

- Arquivo: `src/pages/Login.tsx`
  - Mostrar alerta amigável quando chegar `?auth_error=...` (ex.: “Não foi possível concluir o login social. Tente novamente.”).
  - Isso evita experiência de “não aconteceu nada”.

3) Validação após implementação
- Fluxo E2E:
  1. clicar “Entrar” → Google;
  2. voltar para `/` sem `code/state` na URL;
  3. botão “Entrar” deve virar avatar/menu;
  4. para primeiro acesso social incompleto, redirecionar para `/complete-social-profile`.
- Observabilidade:
  - confirmar no Supabase Analytics que há `POST /functions/v1/auth0-bridge` no login real.
  - se falhar, confirmar que a UI mostra erro explícito no login.
- Regressão:
  - testar login por e-mail/senha e logout para garantir que não quebramos o fluxo híbrido atual.

4) Checklist de configuração externa (paralelo ao código)
- Auth0 Application:
  - Allowed Callback URLs, Logout URLs, Web Origins e Allowed Origins (CORS) com:
    - `https://www.divulgacaratinga.com`
    - `https://divulgacaratinga.com`
    - URLs de preview/local usadas no projeto
- Garantir que o domínio em produção esteja de fato rodando o build atualizado deste repositório (evitar testar uma versão antiga e achar que o código novo falhou).

5) Risco e mitigação
- Risco: alterar `cookieDomain` em ambiente errado pode impactar preview/local.
- Mitigação: aplicar essa opção apenas quando `hostname` terminar com `divulgacaratinga.com`; manter comportamento atual nos demais ambientes.
