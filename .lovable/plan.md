
Objetivo: eliminar o erro `Erro 400: redirect_uri_mismatch` no login com Google usando o fluxo atual (Firebase popup + bridge para Supabase com `signInWithIdToken`), sem mudar a arquitetura existente.

## O que eu encontrei no projeto

1. O login Google já está implementado via Firebase:
   - `src/contexts/AuthContext.tsx` usa `signInWithPopup(firebaseAuth, googleProvider)`.
   - Depois envia o `idToken` para o Supabase com `supabase.auth.signInWithIdToken({ provider: 'google', token })`.
2. O `authDomain` já está correto no SDK:
   - `src/lib/firebase.ts` está com `authDomain: "divulgapiedadeoficial.web.app"`.
3. Não há Client ID hardcoded no frontend (isso é esperado com Firebase Web SDK).
4. Portanto, o `redirect_uri_mismatch` é de configuração externa (Google Cloud/Firebase/Supabase), não de código do app.

## Plano de execução (ordem correta)

### Etapa 1 — Alinhar o Client ID “oficial” do fluxo
Confirmar que o Client ID ativo no Firebase Google Provider é exatamente:
`440016984215-m4cvvm9khjl7mbaek15s5fo9rr5p7rv1.apps.googleusercontent.com`

Se o Firebase estiver usando outro Client ID, o popup pode chamar credencial diferente da que você configurou no Google Cloud.

### Etapa 2 — Corrigir credencial OAuth no Google Cloud (a principal causa do erro 400)
No Google Cloud Console, abrir **APIs e serviços > Credenciais > OAuth 2.0 Client IDs** e editar o Client ID acima.

Garantir:
- **Authorized JavaScript origins**
  - `https://divulgapiedadeoficial.web.app`
  - `https://divulgapiedade.com`
- **Authorized redirect URIs**
  - `https://divulgapiedadeoficial.web.app/__/auth/handler`

Observação importante: o erro `redirect_uri_mismatch` acontece quando esse URI de redirect não está exatamente cadastrado (incluindo protocolo, domínio e path).

### Etapa 3 — Validar Firebase Auth
No Firebase Console:
- **Authentication > Sign-in method > Google**: ativado.
- **Authentication > Settings > Authorized domains**: incluir
  - `divulgapiedadeoficial.web.app`
  - `divulgapiedade.com`

### Etapa 4 — Manter bridge com Supabase compatível
Como o app usa `signInWithIdToken`, no Supabase deve estar configurado o mesmo provider Google com:
- mesmo **Client ID**
- **Client Secret** correspondente

Sem isso, o popup Firebase até autentica, mas o bridge para sessão Supabase pode falhar.

### Etapa 5 — End-to-end de validação
Testar em aba anônima:
1. Acessar `https://divulgapiedade.com/login`
2. Clicar “Entrar com Google”
3. Confirmar:
   - popup abre sem erro 400
   - retorna para o app
   - sessão Supabase ativa
   - redireciona para `/`

## Hardening que eu implementarei após sua aprovação (opcional, recomendado)

Mesmo corrigindo o console, vale melhorar UX de erro:

1. `src/contexts/AuthContext.tsx`
   - Normalizar erros de Google/Firebase/Supabase em mensagens legíveis.
   - Capturar casos de OAuth config mismatch e retornar erro amigável.

2. `src/components/auth/EmailLoginForm.tsx`
   - Mostrar toast orientando ação (“configuração de OAuth inválida, verifique redirect URI”).
   - Evitar mensagem genérica quando houver código conhecido.

3. (Opcional) logging de diagnóstico controlado em dev
   - registrar `error.code`, `error.message` e origem (Firebase vs Supabase) para depuração rápida sem expor segredo.

## Riscos e cuidados

- Você compartilhou um Client Secret no chat anteriormente; por segurança, recomendo **rotacionar** esse secret no Google Cloud após estabilizar o login.
- Se testar em domínio diferente (preview temporário), pode exigir configuração extra de domínio/origin e causar erro diferente.
- Propagação/configuração pode levar alguns minutos após salvar no Google Cloud/Firebase.

## Critério de sucesso

- Não aparece mais `Erro 400: redirect_uri_mismatch`.
- Login Google conclui no Firebase.
- Sessão é criada no Supabase via `signInWithIdToken`.
- Usuário chega autenticado na página inicial sem intervenção manual.
