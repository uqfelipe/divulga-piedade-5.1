
Objetivo
- Resolver de vez o erro do Google OAuth mostrado na imagem: `Erro 400: redirect_uri_mismatch` durante “Entrar com Google”, mantendo o fluxo atual (Firebase popup + `signInWithIdToken` no Supabase).

Diagnóstico do que a imagem confirma
- O erro atual não é de UI nem de lógica principal do app.
- O popup chega no Google (`accounts.google.com`) e falha por incompatibilidade entre:
  - `redirect_uri` enviado pelo Firebase Auth
  - e os Redirect URIs permitidos no OAuth Client correspondente no Google Cloud.
- Ou seja: o bloqueio ainda está em configuração externa (Google/Firebase), não no componente React.

O que já está correto no código
- `src/lib/firebase.ts`: `authDomain` está definido (`divulgapiedadeoficial.web.app`), que é o domínio que costuma gerar o handler `.../__/auth/handler`.
- `src/contexts/AuthContext.tsx`: fluxo está correto para o bridge:
  1) `signInWithPopup(firebaseAuth, googleProvider)`
  2) pega `idToken`
  3) envia para `supabase.auth.signInWithIdToken(...)`
- `src/components/auth/EmailLoginForm.tsx`: tratamento de erro já melhorado (mensagem amigável e silent codes).

Problema real (resumo simples)
- O Google está recusando o `redirect_uri` usado no popup porque esse URI não está cadastrado exatamente no OAuth Client que está atendendo essa autenticação.
- Isso pode acontecer mesmo se “parece” tudo configurado, quando o cliente editado não é o mesmo cliente efetivamente usado no popup.

Plano de execução (sem alterar arquitetura)
1) Identificar o OAuth Client exato que está falhando
- No erro do Google, clicar em “detalhes do erro”.
- Copiar os 2 campos:
  - `redirect_uri` exato rejeitado
  - `client_id` exato usado na tentativa
- Esse passo elimina tentativa no escuro.

2) Corrigir esse client_id no Google Cloud (o mesmo do passo 1)
- Em APIs e Serviços > Credenciais > OAuth 2.0 Client IDs > abrir o `client_id` exato.
- Garantir:
  - Authorized JavaScript origins:
    - `https://divulgacaratinga.shop`
    - `https://www.divulgacaratinga.shop`
    - (se usado no fluxo) `https://divulgapiedadeoficial.web.app`
  - Authorized redirect URIs:
    - o `redirect_uri` exato copiado dos detalhes do erro (normalmente `https://divulgapiedadeoficial.web.app/__/auth/handler`).

3) Validar Firebase Auth para o novo domínio
- Firebase Console > Authentication > Settings > Authorized domains:
  - `divulgacaratinga.shop`
  - `www.divulgacaratinga.shop` (recomendado adicionar também)
  - manter `divulgapiedadeoficial.web.app`.
- Firebase > Sign-in method > Google:
  - confirmar provider ativo e sem conflito de configuração manual incorreta.

4) Revalidar Supabase (bridge Firebase -> Supabase)
- Supabase Auth > Providers > Google:
  - usar o mesmo `client_id` e `client_secret` corretos do fluxo.
- Supabase Auth > URL Configuration:
  - Site URL: `https://divulgacaratinga.shop`
  - Redirect URLs: incluir `https://divulgacaratinga.shop/**` e `https://www.divulgacaratinga.shop/**`.

5) Teste end-to-end controlado
- Testar em janela anônima (sem extensão, sem VPN/adblock):
  1. abrir `https://divulgacaratinga.shop/login`
  2. clicar “Entrar com Google”
  3. confirmar que popup não mostra mais erro 400
  4. confirmar retorno ao app com sessão ativa.

Hardening técnico recomendado (próxima implementação após aprovação)
- Adicionar diagnóstico temporário no `AuthContext` para extrair e logar, em dev, o `client_id`/`redirect_uri` vindos da mensagem de erro OAuth (quando existir).
- Mostrar toast mais prescritivo no login (“Client OAuth X não autoriza redirect Y” em ambiente de desenvolvimento).
- Isso reduz muito o tempo de correção em futuras trocas de domínio.

Riscos e cuidados
- Mudanças em Google/Firebase podem levar alguns minutos para propagar.
- Se houver múltiplos OAuth clients parecidos, editar o client errado mantém o erro.
- Evitar trocar `authDomain` no código neste momento; o alvo é alinhar o client configurado ao redirect realmente usado no popup.

Critério de sucesso
- Não aparece mais `Erro 400: redirect_uri_mismatch`.
- Popup Google conclui autenticação.
- Supabase recebe `idToken` e cria sessão.
- Usuário volta autenticado para a home.
