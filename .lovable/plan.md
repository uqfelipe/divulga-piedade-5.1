
# Auditoria e Hardening de Segurança do Banco de Dados

## Diagnóstico: O Que Já Está Correto

Antes de detalhar o plano, é importante ser preciso sobre o estado atual para não quebrar o projeto:

**Já implementado corretamente:**
- RLS ativo (`rowsecurity = true`) em todas as 27 tabelas
- `SUPABASE_SERVICE_ROLE_KEY` ausente em todo o código frontend
- Tabelas sensíveis (`profiles`, `business_profiles`, `drivers`) com policy `USING (false)` — acesso direto bloqueado
- Roles em tabela separada (`user_roles`) seguindo o padrão correto, sem armazenamento de role no perfil
- Operações críticas (deletar conta, admin, pagamentos) já via Edge Functions autenticadas

**O que precisa ser corrigido:**

---

## Problema 1: REVOKE das Permissões de Nível de Objeto (GRANT)

A query `has_table_privilege` revelou que `anon` e `authenticated` têm **SELECT, INSERT, UPDATE, DELETE** em absolutamente todas as tabelas — mesmo as que têm `USING (false)`.

Isso é um risco real: embora o RLS bloqueie os dados via policies, o **GRANT em nível de objeto** permanece excessivamente permissivo. Um atacante com a anon key pode tentar qualquer operação. O Postgres executa primeiro o GRANT, depois o RLS — mas a superfície de ataque é desnecessariamente ampla.

**Solução:** REVOKE cirúrgico, preservando apenas o que o projeto realmente usa:

```sql
-- Revogar tudo de anon e authenticated nas tabelas sensíveis
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- Regrupar apenas o necessário — SELECT nas tabelas/views públicas
GRANT SELECT ON public.profiles_public TO anon, authenticated;
GRANT SELECT ON public.business_profiles_public TO anon, authenticated;
GRANT SELECT ON public.drivers_public TO anon, authenticated;
GRANT SELECT ON public.notifications_with_user TO authenticated;

-- Tabelas que anon pode LER (dados públicos do app)
GRANT SELECT ON public.app_settings TO anon, authenticated;
GRANT SELECT ON public.bus_schedules TO anon, authenticated;
GRANT SELECT ON public.pharmacy_shifts TO anon, authenticated;
GRANT SELECT ON public.news TO anon, authenticated;
GRANT SELECT ON public.advertisements TO anon, authenticated;
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT SELECT ON public.contact_categories TO anon, authenticated;
GRANT SELECT ON public.contacts TO anon, authenticated;
GRANT SELECT ON public.sell_items TO anon, authenticated;
GRANT SELECT ON public.post_comments TO anon, authenticated;
GRANT SELECT ON public.post_reactions TO anon, authenticated;
GRANT SELECT ON public.review_likes TO anon, authenticated;
GRANT SELECT ON public.game_scores TO anon, authenticated;
GRANT SELECT ON public.poll_votes TO anon, authenticated;

-- Tabelas que só authenticated pode LER
GRANT SELECT ON public.notifications TO authenticated;
GRANT SELECT ON public.user_favorites TO authenticated;
GRANT SELECT ON public.sell_item_payments TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT SELECT ON public.pinned_drivers TO authenticated;
GRANT SELECT ON public.sell_item_reports TO authenticated;
GRANT SELECT ON public.post_reports TO authenticated;
GRANT SELECT ON public.account_recovery TO authenticated;
GRANT SELECT ON public.business_profiles TO authenticated;
GRANT SELECT ON public.drivers TO authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT SELECT ON public.whatsapp_verification_codes TO authenticated;

-- Operações de escrita — APENAS authenticated e APENAS nas tabelas necessárias
GRANT INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sell_items TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sell_item_payments TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.sell_item_reports TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.user_favorites TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.post_comments TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.post_reactions TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.poll_votes TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.review_likes TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.game_scores TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.pinned_drivers TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.advertisements TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.drivers TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.business_profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.post_reports TO authenticated;
GRANT INSERT, DELETE ON public.account_recovery TO authenticated;
GRANT INSERT ON public.whatsapp_verification_codes TO anon, authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
```

---

## Problema 2: FORCE ROW LEVEL SECURITY Não Está Ativo

`rls_forced = false` em todas as tabelas. O `FORCE RLS` garante que **nem mesmo o dono da tabela (`postgres`)** burle as policies — essencial em contextos cloud onde o `postgres` role pode ser atingido via SQL Editor do dashboard.

**Solução:**
```sql
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE 'ALTER TABLE public.' || quote_ident(r.tablename) || ' FORCE ROW LEVEL SECURITY;';
  END LOOP;
END $$;
```

---

## Problema 3: Policy `user_roles` com `USING (true)` para `public`

A tabela `user_roles` tem uma policy `SELECT` com `USING (true)` para o role `public` (que inclui `anon`). Isso expõe a lista completa de todos os usuários admin/moderador para qualquer visitante com a anon key.

**Situação atual:**
```
Policy: "Users can view all roles" → USING (true) → role: public
```

**Risco:** Qualquer pessoa pode fazer `GET /rest/v1/user_roles` e ver quem são os admins do sistema.

**Solução — restringir para authenticated e apenas o próprio registro:**
```sql
-- Remover policy aberta
DROP POLICY "Users can view all roles" ON public.user_roles;

-- Criar policy segura: cada usuário vê apenas o próprio role
CREATE POLICY "Users can view own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
```

> O frontend usa `get_my_role()` (função SECURITY DEFINER) para verificar roles — não consulta `user_roles` diretamente. Essa mudança não quebra nada.

---

## Problema 4: Itens Vendidos Acessíveis por `anon` sem Restrição

A tabela `sell_items` tem `USING (is_active = true)` para qualquer `public` — inclui `anon`. Isso é intencional (listagem pública) mas o GRANT de INSERT/UPDATE/DELETE também estava aberto para `anon`. Com o REVOKE do Problema 1, isso é corrigido.

---

## O Que NÃO Será Alterado (E Por Quê)

| Item | Motivo para manter |
|---|---|
| `app_settings` com `USING (true)` | Necessário: o app verifica modo de manutenção antes do login |
| `sell_items` leitura pública | Intencional: feed de classificados é público |
| `news`, `advertisements` leitura pública | Intencional: conteúdo público do app |
| `game_scores` leitura pública | Intencional: ranking público do jogo |
| `post_comments`, `post_reactions` leitura pública | Intencional: feed social público |
| Views `profiles_public`, `business_profiles_public`, `drivers_public` | São SECURITY DEFINER — seguras por design |
| `CORS` e `Realtime` | Configurados no dashboard Supabase — fora do escopo de código; fornecer orientação manual |

---

## O Que Será Feito (Resumo Técnico)

| Etapa | SQL | Impacto |
|---|---|---|
| REVOKE ALL + GRANT cirúrgico | 1 migração | Elimina permissões excessivas de objeto |
| FORCE RLS em todas as tabelas | 1 migração | Bloqueia bypass pelo role `postgres` |
| DROP + recriar policy de `user_roles` | 1 migração | Oculta lista de admins de usuários anônimos |

**Total: 1 migração SQL consolidada — zero mudanças de código frontend.**

---

## Orientações Manuais (Dashboard Supabase)

Estas etapas precisam ser feitas manualmente no painel:

**CORS (Settings > API):**
- Adicionar `https://seudominio.com` na lista de origens permitidas
- Remover o `*` wildcard se presente

**Realtime (Database > Replication):**
- Desativar para: `profiles`, `business_profiles`, `drivers`, `sell_item_payments`, `account_recovery`, `whatsapp_verification_codes`
- Manter ativo para: `sell_items`, `notifications`, `news`, `posts` (o app usa realtime nessas)

**Proteção contra senhas vazadas (Authentication > Email):**
- Ativar "Enable Leaked Password Protection"

---

## Arquivos Modificados

| Arquivo | Tipo | Mudança |
|---|---|---|
| Nova migração SQL | SQL | REVOKE/GRANT cirúrgico + FORCE RLS + policy user_roles |

Zero mudanças de código TypeScript/React.
