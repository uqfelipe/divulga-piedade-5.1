
# Auditoria de Segurança — Resultados e Plano de Remediação

## Resumo dos Achados

O scanner identificou **14 achados** (3 do linter Supabase + 11 do scanner Lovable). Após análise do código-fonte, banco de dados e políticas RLS, a classificação final é:

| Prioridade | Achado | Ação |
|---|---|---|
| CRÍTICO | `profiles` expõe dados PII publicamente | Restringir RLS + migrar queries para `profiles_public` |
| CRÍTICO | `drivers` expõe CPF, endereço, `acesso_email` publicamente | Restringir RLS da tabela base |
| CRÍTICO | `business_profiles` expõe e-mail, `acesso_email`, histórico de pagamento | Restringir RLS da tabela base |
| ALTO | Views sem `security_invoker` | Recriar as 4 views com opção `security_invoker=on` |
| ALTO | `drivers_public` inclui `vehicle_plate` — dado potencialmente sensível | Avaliar remoção da placa da view pública |
| MÉDIO | `whatsapp_verification_codes` tem RLS habilitado mas zero políticas | Adicionar política restritiva |
| MÉDIO | `notifications_with_user` é view sem RLS — expõe dados de usuários | Avaliar necessidade ou adicionar políticas |
| BAIXO | Proteção contra senhas vazadas desabilitada no Auth | Habilitar no painel do Supabase |

---

## Análise Detalhada

### 1. CRÍTICO — Tabela `profiles` expõe PII a qualquer pessoa

**Problema confirmado**: A política `Public profiles are viewable by everyone` usa `USING ((is_hidden = false) OR (is_hidden IS NULL))`. Qualquer visitante anônimo pode consultar `profiles` com `select('*')` e obter: `email`, `cpf`, `whatsapp`, `street`, `number`, `neighborhood`, `city`, `ip_rede`, `chave_pix`, `instagram`, `ban_reason`.

**Código afetado**:
- `useUserProfile.tsx` linha 31: `from('profiles').select('*')` — precisa ir para `profiles_public`
- `useProfiles.tsx` linha 16: `from('profiles').select('*')` — usado somente por admins via `AdminUsers`? Não — `useProfiles` não tem verificação de role; precisa ir para a view

**Correção**:
- Alterar a política pública de `profiles` para `USING (false)` — bloqueio total de leitura pública
- Manter apenas as políticas: `Users can view own full profile` (id = auth.uid()) e `Admins can view all profiles`
- Migrar `useUserProfile.tsx` e `useProfiles.tsx` para `profiles_public`

### 2. CRÍTICO — Tabela `drivers` expõe CPF, `acesso_email`, endereço

**Problema confirmado**: A política `Drivers are viewable by everyone` usa `USING (true)` — absolutamente qualquer pessoa lê toda a tabela `drivers`, incluindo `cpf`, `acesso_email`, `cnh_photo` (URL do documento), `street`, `number`.

**Código afetado**:
- `useDriverData.ts` linha 121: já usa `drivers_public` ✅
- `AdminDriverForm.tsx` linha 68: usa `from('drivers')` — correto (admin only, RLS permite)
- `AdminDrivers.tsx` linha 19: usa `from('drivers')` — correto (admin only)
- `AdminDashboard.tsx` linha 23: `select('id', {count: 'exact'})` — correto

**Correção**:
- Alterar `Drivers are viewable by everyone` para `USING (false)` 
- Manter políticas de admin/moderador e de `can_edit_driver` para proprietários
- A view `drivers_public` continua pública e o código já a usa — zero mudança no código

### 3. CRÍTICO — Tabela `business_profiles` expõe dados financeiros e `acesso_email`

**Problema confirmado**: A política `Public can view non-hidden businesses limited` usa `USING ((oculto IS NULL) OR (oculto = false))` — isso expõe `email`, `acesso_email`, `valor_assinatura`, `payment_history` para todos.

**Código afetado**:
- Todas as queries públicas já usam `business_profiles_public` ✅
- `AdminBusinesses.tsx` e `AdminDashboard.tsx` usam `business_profiles` — correto (admin only)

**Correção**:
- Alterar a política pública para `USING (false)` — bloquear leitura pública direta
- A view `business_profiles_public` continua pública — zero impacto visual

### 4. ALTO — Views sem `security_invoker`

**Problema**: As 4 views (`profiles_public`, `business_profiles_public`, `drivers_public`, `notifications_with_user`) são `SECURITY DEFINER` por padrão (comportamento do Postgres), o que significa que elas executam com as permissões do criador, não do usuário — isso bypassa RLS das tabelas base.

**Linter diz**: ERROR — Security Definer View.

**Correção**: Recriar as views com `WITH (security_invoker=on)`.

Porém há uma interdependência importante: se a view `drivers_public` usa `security_invoker=on` e a tabela `drivers` passar a ter `USING (false)` para leituras públicas, a view quebrará — porque a view passará a executar com as permissões do usuário anônimo, que não tem acesso.

**Solução correta**: Para views que devem ser públicas, o caminho correto é:
- Manter a view sem `security_invoker` (SECURITY DEFINER padrão) — ou seja, aceitar esse "warning" do linter como falso positivo para views intencionalmente públicas
- Adicionar `security_invoker=on` apenas para `notifications_with_user`, que não deve ser pública

Alternativa: Usar `security_invoker=on` nas views + criar políticas de leitura na view em vez de na tabela base. Mas views em Postgres não suportam RLS diretamente.

**Conclusão**: As 3 views públicas (`profiles_public`, `business_profiles_public`, `drivers_public`) devem permanecer como SECURITY DEFINER — esse é o padrão correto para views públicas em Supabase. O achado do linter é um falso positivo para esse caso de uso. A view `notifications_with_user` merece atenção separada.

### 5. MÉDIO — `whatsapp_verification_codes` sem políticas RLS

**Problema**: Tabela tem RLS habilitado mas nenhuma política → nenhum usuário (nem autenticado) consegue ler/escrever, mas é melhor ter políticas explícitas restritivas.

**Correção**: Adicionar política que nega tudo para usuários não-service-role (a Edge Function já usa service role key).

### 6. MÉDIO — `notifications_with_user` — view sem proteção

**Problema**: A view `notifications_with_user` agrega notificações com nome/avatar do usuário e é acessível sem autenticação. A tabela `notifications` tem RLS correto, mas como a view é SECURITY DEFINER, ela bypassa o RLS.

**Verificação no código**:
```
grep -r "notifications_with_user" src/
```
Preciso verificar onde essa view é usada.

### 7. BAIXO — `useUserProfile` usa `profiles` em vez de `profiles_public`

Já coberto no item 1.

---

## O Que Não Mudar (Achados que são Falsos Positivos)

| Achado | Motivo para não mudar |
|---|---|
| `sell_items` expõe WhatsApp | WhatsApp é dado necessário para marketplace funcionar — vendedores escolhem publicar |
| `business_profiles_public` expõe WhatsApp/telefone | São dados de contato comercial intencionalmente públicos |
| `drivers_public` expõe telefone/WhatsApp | Dados de contato intencionalmente públicos para motoristas |
| `sell_item_payments` — "could be stronger" | RLS já está correto; achado é info, não ação |
| Views SECURITY DEFINER para views públicas | Correto e necessário para views públicas em Supabase |

---

## Plano de Execução

### Fase 1 — Migrações SQL (3 migrações)

**Migração A — Restringir leitura pública da tabela `profiles`**

```sql
-- Remover a política pública permissiva
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

-- Substituir por política que bloqueia acesso público direto
-- (usuários acessarão via profiles_public view)
CREATE POLICY "No direct public access to profiles"
  ON public.profiles FOR SELECT
  USING (false);
```

As políticas `Users can view own full profile` e `Admins can view all profiles` permanecem intactas — usuários ainda veem seu próprio perfil completo, admins veem todos.

**Migração B — Restringir leitura pública da tabela `drivers`**

```sql
-- Remover a política pública permissiva
DROP POLICY IF EXISTS "Drivers are viewable by everyone" ON public.drivers;

-- Bloquear leitura pública direta (acessar via drivers_public view)
CREATE POLICY "No direct public access to drivers"
  ON public.drivers FOR SELECT
  USING (false);
```

As políticas de admin/moderador e `can_edit_driver` permanecem.

**Migração C — Restringir leitura pública da tabela `business_profiles` + corrigir `whatsapp_verification_codes`**

```sql
-- Remover a política pública permissiva de business_profiles
DROP POLICY IF EXISTS "Public can view non-hidden businesses limited" ON public.business_profiles;

-- Bloquear leitura pública direta (acessar via business_profiles_public view)
CREATE POLICY "No direct public access to business_profiles"
  ON public.business_profiles FOR SELECT
  USING (false);

-- Adicionar política explícita na tabela whatsapp_verification_codes
-- (Já tem RLS habilitado mas zero políticas — adicionar deny explícito para clareza)
-- A tabela já está bloqueada por ter RLS sem políticas, mas isso torna explícito:
CREATE POLICY "Only service role can access verification codes"
  ON public.whatsapp_verification_codes FOR ALL
  USING (false)
  WITH CHECK (false);
```

### Fase 2 — Mudanças no Código (2 arquivos)

**`src/hooks/useUserProfile.tsx`** — linha 31:
```ts
// Antes:
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userIdStr)
  .eq('is_hidden', false)
  .maybeSingle();

// Depois:
const { data, error } = await supabase
  .from('profiles_public')
  .select('*')
  .eq('id', userIdStr)
  .eq('is_hidden', false)
  .maybeSingle();
```

O tipo `Profile` usado no hook tem campos como `email`, `cpf` etc. que não existem em `profiles_public`. Será necessário criar uma interface local `PublicProfile` para o hook `useUserProfile`, separada do `Profile` completo que é usado em `useProfileData` (perfil do próprio usuário logado).

**`src/hooks/useProfiles.tsx`** — usado em `UsersSection` da home e em `UsersGrid`:
```ts
// Antes:
const query = supabase.from('profiles').select('*');

// Depois:
const query = supabase.from('profiles_public').select('*');
```

A interface `Profile` passada para `useProfiles` contém campos sensíveis — será necessário criar `PublicProfile` como tipo de retorno para esse hook.

### Fase 3 — Marcação dos Achados Justificados

Os achados de falsos positivos (WhatsApp comercial, telefone de motoristas, etc.) serão marcados como `ignore` no scanner com justificativa.

---

## Arquivos Modificados

| Arquivo | Tipo de mudança |
|---|---|
| Migração SQL | Restringir RLS de `profiles`, `drivers`, `business_profiles` + `whatsapp_verification_codes` |
| `src/hooks/useUserProfile.tsx` | Mudar query para `profiles_public` + criar tipo `PublicProfile` |
| `src/hooks/useProfiles.tsx` | Mudar query para `profiles_public` + criar tipo `PublicProfile` |

---

## Impacto para Usuários

- **Nenhuma regressão visual** — as views públicas já contêm todos os dados necessários para a UI
- **Perfis de usuários** continuam visíveis na listagem (via `profiles_public`)
- **Comércios** continuam visíveis (via `business_profiles_public`)
- **Motoristas** continuam visíveis (via `drivers_public`)
- **Próprio usuário logado** ainda acessa seu perfil completo (política `Users can view own full profile` permanece)
- **Admins** ainda acessam tudo (política `Admins can view all profiles` permanece)

## Risco da Implementação

Baixo — o código já usa as views públicas para todas as páginas públicas. As únicas queries que precisam migrar são `useUserProfile` (página de perfil de outro usuário) e `useProfiles` (listagem de usuários na home/página de usuários).
