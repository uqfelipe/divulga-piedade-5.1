

## Relatório de Auditoria de Cibersegurança

---

### 1. Credenciais e Segredos Expostos

| Severidade | Achado |
|---|---|
| **BAIXO** | Chaves Supabase `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` estão hardcoded em `src/integrations/supabase/client.ts` e no `.env`. Isso é aceitável — são chaves públicas (anon key) e a segurança depende do RLS. |
| **BAIXO** | Auth0 Domain e Client ID (`VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`) expostos no frontend — esperado para SPA, não é vulnerabilidade. |
| **OK** | Segredos sensíveis (SERVICE_ROLE_KEY, MISTICPAY secrets, LOVABLE_API_KEY) estão corretamente armazenados como Supabase secrets e acessíveis apenas em Edge Functions. Nenhum vazamento no frontend. |

**Resultado: Sem problemas críticos.**

---

### 2. Autenticação e Autorização — Falhas Detectadas

| Severidade | Achado |
|---|---|
| **MÉDIO** | **Rota `/admin` protegida apenas no frontend.** O componente `Admin.tsx` verifica `isAdmin` via `useUserRole()` e redireciona se não for admin. Contudo, essa é apenas proteção de UI — todas as operações admin dependem de RLS/RPC server-side, o que é correto. A proteção frontend é suficiente como UX guard, e as operações reais têm `has_role(auth.uid(), 'admin')`. |
| **MÉDIO** | **`moderate-content` tem `verify_jwt = false`** mas NÃO valida o chamador internamente. Qualquer pessoa pode invocar essa Edge Function passando `userId` de outro usuário, potencialmente causando ban automático de qualquer conta. Um atacante pode enviar conteúdo ofensivo com o `userId` de outra pessoa para banir vítimas arbitrárias. |
| **MÉDIO** | **`auth0-bridge` tem `verify_jwt = false`** — esperado, pois recebe token Auth0 e não Supabase JWT. A validação é feita internamente via JWKS. OK. |
| **BAIXO** | **`cleanup-old-notifications` tem `verify_jwt = false`** — precisa verificar se há alguma proteção interna (parece ser um cron job). Risco baixo se não aceitar parâmetros destrutivos do corpo da requisição. |
| **OK** | `admin-delete-user` e `delete-user-account`: ambas verificam autenticação e autorização server-side corretamente, apesar de `verify_jwt = false`. |
| **OK** | RLS está bem implementado. Tabelas sensíveis (`profiles`, `drivers`, `business_profiles`) bloqueiam acesso público direto (`USING (false)`) e usam views `SECURITY DEFINER`. |
| **OK** | Roles armazenados em tabela separada `user_roles`, conforme boas práticas. |

---

### 3. Validação de Entrada e Saída — Riscos Encontrados

| Severidade | Achado |
|---|---|
| **CRÍTICO** | **`misticpay-webhook` não valida a origem da requisição.** Tem `verify_jwt = false` e aceita qualquer POST com `transactionId` + `status: "COMPLETO"`. Um atacante que conheça ou adivinhe um `transactionId` pendente pode forjar um webhook e ativar pagamentos sem pagar. **Recomendação**: validar um HMAC/signature do MisticPay ou verificar via API se a transação realmente foi paga. |
| **MÉDIO** | **`moderate-content` — userId não é validado contra o chamador autenticado.** O frontend envia `userId` no body, mas a Edge Function não verifica se esse `userId` corresponde ao token JWT do chamador. Isso permite que um usuário malicioso dispare moderação com o `userId` de outra pessoa. |
| **BAIXO** | `dangerouslySetInnerHTML` usado em 3 arquivos — todos para `JSON-LD` structured data via `JSON.stringify()`. Isso é seguro pois `JSON.stringify` escapa caracteres especiais. Sem risco de XSS. |
| **BAIXO** | Upload de imagens (`uploadImage.ts`) valida tipo MIME e tamanho. Porém, validação de MIME é feita apenas pelo `file.type` do browser, que pode ser falsificado. O Supabase Storage e a compressão de imagem mitigam parcialmente. |
| **OK** | Sem uso de SQL dinâmico no frontend. Todas as queries usam Supabase SDK com parâmetros. |

---

### 4. Comunicação e Criptografia

| Severidade | Achado |
|---|---|
| **OK** | Todas as comunicações são via HTTPS (Supabase, Auth0, MisticPay API). |
| **OK** | Tokens JWT assinados com RS256 (Auth0) e HS256 (Supabase). |
| **BAIXO** | IP do usuário é coletado e armazenado em `profiles.ip_rede` via API pública `ipify.org`. Isso é um dado pessoal (PII) — verificar conformidade com LGPD. O IP é enviado sem criptografia adicional dentro do campo. |

---

### 5. Dependências Vulneráveis ou Obsoletas

| Severidade | Achado |
|---|---|
| **BAIXO** | Algumas Edge Functions usam `https://deno.land/std@0.168.0/http/server.ts` — versão antiga (2022). Outras já usam `Deno.serve()` nativo. Recomenda-se migrar as restantes. |
| **INFO** | O projeto usa versões recentes das dependências principais (React 18, Supabase JS v2.95, Vite 5). Sem vulnerabilidades conhecidas óbvias. |
| **INFO** | `vite-plugin-pwa` v1.2.0 — verificar se há atualizações de segurança. |

---

### 6. Problemas de Logs e Monitoramento

| Severidade | Achado |
|---|---|
| **MÉDIO** | **`AdminSettings.tsx` usa `console.error` direto em produção** (não usa `logger`), expondo userId e detalhes de erro no console do browser de produção. Linhas 38, 50, 73, 85. |
| **MÉDIO** | **`AuthContext.tsx` usa `console.error` e `console.warn` direto** em produção (linhas 89, 274, 307). Pode expor detalhes de autenticação no console. |
| **BAIXO** | **Edge Functions logam dados potencialmente sensíveis**: `misticpay-webhook` loga `clientName`, `clientDocument`, `transactionId`, `value` inteiros (linhas 24, 46-47, 77). Dados financeiros e CPF em logs. |
| **BAIXO** | `auth0-bridge` loga emails de usuários (linhas 137, 261). |
| **OK** | O `logger.ts` corretamente silencia logs em produção para a maioria do código. |

---

### 7. Arquitetura e Organização

| Severidade | Achado |
|---|---|
| **MÉDIO** | **Excesso de Edge Functions com `verify_jwt = false`** (15 funções). Embora muitas façam validação interna, a superfície de ataque é ampla. Recomenda-se habilitar JWT verification por padrão e só desabilitar para webhooks externos legítimos. |
| **BAIXO** | `CORS: Access-Control-Allow-Origin: '*'` em todas as Edge Functions. Para funções administrativas (admin-delete-user, cleanup-orphan-storage), seria mais seguro restringir a origem ao domínio da aplicação. |
| **OK** | Separação adequada frontend/backend. Lógica sensível está em Edge Functions e RPC com SECURITY DEFINER. |
| **OK** | Sem arquivos de backup, dumps ou versões antigas acessíveis. |

---

### Prioridade de Correções

#### CRÍTICO (corrigir imediatamente)
1. **Webhook MisticPay sem validação de origem** — permite forjar pagamentos. Adicionar validação de assinatura/HMAC ou verificação server-to-server com API MisticPay.

#### MÉDIO (corrigir em breve)
2. **`moderate-content` aceita `userId` arbitrário** — validar que o `userId` corresponde ao JWT do chamador, ou remover o parâmetro `userId` e extraí-lo do token.
3. **Console.log/error direto em produção** em `AdminSettings.tsx` e `AuthContext.tsx` — migrar para `logger`.
4. **Logs de Edge Functions contêm PII** (CPF, email, nomes) — sanitizar dados sensíveis antes de logar.
5. **CORS `*` em funções administrativas** — restringir ao domínio da aplicação.

#### OPCIONAL (boas práticas)
6. Migrar Edge Functions antigas de `deno.land/std` para `Deno.serve()` nativo.
7. Revisar conformidade LGPD do armazenamento de IP em `profiles.ip_rede`.
8. Habilitar `verify_jwt = true` por padrão e só desabilitar caso a caso com justificativa documentada.
9. Adicionar rate limiting nas Edge Functions públicas (auth0-bridge, moderate-content).

