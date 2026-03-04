

## Auditoria de Segurança - Divulga Caratinga

---

### 🔐 API & Autenticação (12 pontos)

#### 🔑 Gestão de Chaves de API

| Item | Status | Observação |
|------|--------|-----------|
| Chaves no Supabase Vault | ✅ | 22 secrets configurados no Supabase (MISTICPAY, IMGBB, ONESIGNAL, etc.) |
| Variáveis de ambiente | ✅ | VITE_* para config pública, secrets no Supabase para privadas |
| Rotação de chaves | ⚠️ Manual | Não há automação; requer processo operacional |
| Chaves separadas por ambiente | ⚠️ | Apenas um ambiente (produção) identificado |
| Registro de uso de chaves | ❌ | Sem auditoria de uso de chaves |

#### 👤 Configuração de Autenticação

| Item | Status | Observação |
|------|--------|-----------|
| OAuth implementado | ✅ | Google e Apple via Auth0; email/password via Supabase |
| MFA para admins | ❌ | Não implementado |
| Expiração de sessão | ⚠️ | Usa defaults do Supabase/Auth0; sem diferenciação admin vs user |
| Rotação de refresh token | ✅ | Auth0 configurado com rotação (30s reuse interval) |
| Impressão digital do dispositivo | ❌ | Não implementado |
| Limite de tentativas de login | ⚠️ | Depende dos defaults do Auth0/Supabase; sem controle customizado |
| Logout adequado | ✅ | `cleanLogout()` limpa cookies, sessionStorage, localStorage seletivo, sign out de Auth0 e Supabase |

---

### 🗄️ Segurança do Banco de Dados (10 pontos)

#### 🔐 RLS

| Item | Status | Observação |
|------|--------|-----------|
| RLS em todas as tabelas | ✅ | Todas as tabelas têm RLS + FORCE ROW LEVEL SECURITY |
| Políticas testadas por papel | ✅ | Políticas separadas para admin, moderator, owner, public |
| auth.uid() nas políticas | ✅ | Usado consistentemente; user_id nunca aceito do cliente em RLS |
| Isolamento multi-tenant | N/A | Aplicação single-tenant (comunidade única) |
| Políticas para service role | ⚠️ | Usa defaults do Supabase; sem restrições customizadas |

#### 🛡️ Proteção de Dados

| Item | Status | Observação |
|------|--------|-----------|
| Criptografia de campos sensíveis | ❌ **CRÍTICO** | CPF armazenado em texto plano na tabela `profiles` |
| Soft deletes | ⚠️ Parcial | `advertisements` tem `deleted_at`; `sell_items` usa `is_active`; profiles são hard-deleted |
| Trilhas de auditoria | ❌ | Sem tabela de audit log |
| Backups diários | ✅ | Supabase Pro inclui backups automáticos |
| Teste de restores | ⚠️ Manual | Requer processo operacional |

---

### 🌐 Rede & Infraestrutura (8 pontos)

#### 🛡️ DDoS & Limites

| Item | Status | Observação |
|------|--------|-----------|
| Limites por IP | ⚠️ | Depende do Vercel/Supabase defaults |
| Limites por endpoint | ❌ | Sem rate limiting customizado nas Edge Functions |
| Proteção DDoS | ✅ | Vercel fornece proteção DDoS embutida |
| Modo "Sob Ataque" | ⚠️ | Tem modo manutenção (`app_settings.maintenance_mode`), mas não é DDoS-específico |
| Restrições geográficas | ❌ | Não implementado |

#### 🔒 Segurança de Rede

| Item | Status | Observação |
|------|--------|-----------|
| HTTPS forçado | ✅ | Vercel força HTTPS automaticamente |
| CORS correto | ✅ | Edge Functions administrativas restringem origens a domínios oficiais |
| Cabeçalhos de segurança | ⚠️ **PARCIAL** | `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy` presentes. **Faltam: CSP, HSTS** |

---

### 🧼 Validação & Saneamento de Entrada (7 pontos)

| Item | Status | Observação |
|------|--------|-----------|
| Validação no backend | ✅ | Edge Functions validam JWT, `SECURITY DEFINER` functions validam permissões |
| Saneamento XSS | ✅ | `dangerouslySetInnerHTML` usado apenas com `JSON.stringify()` (JSON-LD seguro) |
| Restrição de uploads | ⚠️ **IMPORTANTE** | Tipo validado (7 formatos). Tamanho: 100MB no serviço geral (excessivo!), 5MB em covers/ads. SVG permitido (vetor de XSS) |
| Consultas parametrizadas | ✅ | Usa Supabase SDK (parametrizado); nenhum SQL raw no frontend |
| Validação de tipos/faixas | ✅ | Zod usado em formulários; DB functions validam internamente |
| Remoção de metadados EXIF | ❌ | Canvas redraw remove parcialmente, mas sem remoção explícita |
| Moderação de conteúdo | ✅ | Gemini AI via `moderate-content` Edge Function + auto-hide com 10 denúncias |

---

### 📈 Monitoramento & Resposta a Incidentes (6 pontos)

| Item | Status | Observação |
|------|--------|-----------|
| Monitoramento de erros | ❌ | Sem Sentry ou similar; usa `logger` local |
| Monitoramento de API | ❌ | Sem detecção de picos |
| Registro de eventos de segurança | ⚠️ Parcial | IP registrado no login; sem log de falhas/negações |
| Plano de resposta a incidentes | ❌ | Não documentado |
| Alertas automáticos | ❌ | Sem integração com Slack/email para eventos críticos |
| Auditorias regulares | ❌ | Sem processo definido |

---

### 🖥️ Segurança do Frontend (4 pontos)

| Item | Status | Observação |
|------|--------|-----------|
| DevTools desativado em prod | ❌ | Não implementado |
| Assinatura de requisições (HMAC) | ❌ | Não implementado |
| SRI (Subresource Integrity) | ❌ | Não implementado (mas sem CDNs externas significativas) |
| Limites no cliente | ⚠️ Parcial | `isSubmitting` em formulários de anúncio; sem debounce global |

---

### Resumo da Pontuação

| Categoria | Máx | Obtido | % |
|-----------|-----|--------|---|
| API & Autenticação | 12 | 6 | 50% |
| Banco de Dados | 10 | 6 | 60% |
| Rede & Infraestrutura | 8 | 4 | 50% |
| Validação de Entrada | 7 | 4 | 57% |
| Monitoramento | 6 | 0.5 | 8% |
| Frontend | 4 | 0.5 | 12% |
| **TOTAL** | **47** | **21** | **45%** |

---

### Top 5 Ações Prioritárias (Implementáveis no Lovable)

1. **Reduzir limite de upload para 5MB** - O `TAMANHO_MAXIMO_MB = 100` em `uploadImage.ts` é excessivo. Reduzir para 5MB e bloquear SVG (vetor de XSS)
2. **Adicionar CSP e HSTS ao `vercel.json`** - Headers de segurança cruciais ausentes
3. **Implementar rate limiting no cliente** - Debounce em botões de pagamento, deleção e envio de formulários
4. **Remover metadados EXIF explicitamente** - O canvas redraw já remove parcialmente, mas uma limpeza explícita é mais segura
5. **Criptografar CPF no banco** - Usar `pgcrypto` ou Supabase Vault para campos PII

