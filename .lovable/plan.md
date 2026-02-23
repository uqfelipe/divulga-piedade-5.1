
Objetivo
- Fazer o popup do Google deixar de exibir `.firebaseapp.com` e passar a exibir um domínio próprio, mantendo o fluxo Firebase → bridge → Supabase funcionando com segurança.

Diagnóstico (com base no código atual e no comportamento)
- O app hoje está com `authDomain: "divulgacaratinga.shop"` em `src/lib/firebase.ts`.
- O login Google usa `signInWithPopup(firebaseAuth, googleProvider)` em `src/contexts/AuthContext.tsx`.
- Em Firebase Auth, o domínio exibido no popup depende do domínio do handler OAuth (`/__/auth/handler`) que o Firebase consegue servir e validar.
- Como o site principal está no Lovable (não no Firebase Hosting), usar o domínio raiz do app como `authDomain` normalmente não é o caminho mais estável para branding do popup.
- O padrão recomendado é usar um subdomínio dedicado para auth (ex.: `auth.divulgacaratinga.shop`) apontado para Firebase Hosting/Auth handler.

Estratégia recomendada
1) Separar “domínio da aplicação” e “domínio do handler de autenticação”:
- App web: `divulgacaratinga.shop` (Lovable)
- Auth handler Firebase: `auth.divulgacaratinga.shop` (Firebase)

2) Ajustar as configurações em 3 lugares obrigatórios:
- Firebase Console (Authorized domains + Hosting custom domain)
- Google Cloud Console (OAuth Client: origins + redirect URI)
- Código (`authDomain`) para usar o subdomínio de auth

Sequência de implementação

Fase 1 — Configuração de domínio de autenticação no Firebase
- No Firebase Console:
  - Authentication → Settings → Authorized domains:
    - Garantir presença de:
      - `auth.divulgacaratinga.shop`
      - `divulgacaratinga.shop`
      - domínio preview do Lovable (quando necessário para testes)
  - Hosting:
    - Conectar `auth.divulgacaratinga.shop` como domínio customizado do Firebase.
    - Validar DNS e SSL até ficar ativo.
- DNS do provedor:
  - Criar o registro que o Firebase pedir para `auth` (normalmente CNAME/A conforme instruções do Firebase).

Fase 2 — Configuração OAuth no Google Cloud
- Em APIs & Services → Credentials → OAuth 2.0 Client (Web):
  - Authorized JavaScript origins:
    - `https://divulgacaratinga.shop`
    - `https://id-preview--6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovable.app` (se quiser testar no preview)
    - (se necessário) `https://6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovableproject.com`
  - Authorized redirect URIs:
    - `https://auth.divulgacaratinga.shop/__/auth/handler`
    - manter também o antigo `https://divulga-caratinga.firebaseapp.com/__/auth/handler` durante transição para evitar quebra temporária
- OAuth consent screen:
  - Confirmar domínio autorizado e logo da marca (isso afeta branding visual do consentimento).

Fase 3 — Ajuste de código
- Atualizar `src/lib/firebase.ts`:
  - `authDomain` para `auth.divulgacaratinga.shop` (não o domínio raiz do app).
- (Melhoria de robustez) Planejar mover config para variáveis de ambiente para evitar novas trocas manuais por ambiente:
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_API_KEY`, etc.

Fase 4 — Verificações fim a fim (obrigatórias)
- Testar no domínio principal `divulgacaratinga.shop`:
  - Login com Google abre popup e mostra domínio customizado (não `.firebaseapp.com`).
  - Conclusão do login retorna sessão válida no Supabase via bridge.
- Testar logout completo:
  - sessão Firebase e Supabase limpas.
- Testar no preview Lovable (se suportado no OAuth client):
  - validar que não quebra desenvolvimento.
- Testar e-mail/senha para garantir que ajuste do `authDomain` não afetou outros métodos.

Critérios de aceite
- Popup Google não exibe mais `.firebaseapp.com` como domínio principal do fluxo.
- Login Google conclui sem `auth/invalid-continue-uri` e sem `auth/unauthorized-domain`.
- Sessão Supabase permanece funcionando (RLS ok) após bridge.
- Fluxo de logout e re-login funciona em produção e preview (quando configurado).

Riscos e mitigação
- Risco: DNS/SSL do subdomínio `auth` ainda propagando.
  - Mitigação: aguardar propagação e validar antes de trocar em produção.
- Risco: redirect URI faltando no OAuth client.
  - Mitigação: checklist explícito de origins + redirect URI.
- Risco: divergência de config entre Firebase, Google Cloud e Supabase.
  - Mitigação: validar configurações em bloco antes do teste final.

Se você aprovar, eu implemento a parte de código e te guio no checklist de console (Firebase/Google) em ordem para resolver isso definitivamente.
