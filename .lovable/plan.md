

# Plano de Organizacao Completa do Banco de Dados Supabase

**Projeto:** Divulga Caratinga (cdowwstpzmyyiacuwpti)
**Data:** 2026-02-27

---

## 1. LEVANTAMENTO COMPLETO

### Tabelas existentes (21 tabelas + 4 views)

```text
Tabela                      | Colunas | Registros (est.) | Comentario
----------------------------|---------|------------------|----------
advertisements              |    13   |        3         | Sim
app_settings                |    10   |        1         | Sim
bus_schedules               |     9   |        1         | Sim
business_profiles           |    39   |        9         | Sim
contact_categories          |     7   |        6         | Sim
contacts                    |    10   |       26         | Sim
drivers                     |    29   |        4         | Sim
game_scores                 |     7   |        0         | Sim
news                        |    13   |        0         | Sim
notifications               |    12   |        0         | Sim
pharmacy_shifts             |    12   |        1         | Sim
pinned_drivers              |     4   |        0         | Sim
profiles                    |    35   |        8         | Sim
review_likes                |     6   |        0         | Sim
sell_item_payments          |    13   |        1         | Sim
sell_item_reports           |     5   |        0         | Sim
sell_items                  |    19   |        1         | Sim
subscription_plans          |     9   |        4         | Sim
user_favorites              |    20   |        0         | Sim
user_roles                  |     4   |        5         | Sim
whatsapp_verification_codes |     7   |        5         | Sim
```

**Views:** `business_profiles_public`, `drivers_public`, `notifications_with_user`, `profiles_public`

---

## 2. CANDIDATOS A REMOCAO

### Tabelas candidatas a remocao

**NENHUMA tabela candidata a remocao.** Todas as 21 tabelas sao referenciadas no codigo e fazem parte do sistema ativo. A tabela `account_recovery` (referenciada nas edge functions de delete) ja foi removida em migracoes anteriores.

### Colunas candidatas a remocao

**Coluna `drivers.expirado`:**
- Tipo: text, nullable
- Dados preenchidos: 0 de 4 registros (sempre NULL)
- Uso no codigo: referenciada apenas em `AdminDriverForm.tsx` (formulario admin) e `AllDrivers.tsx` (tipo)
- **Recomendacao:** Manter se voce planeja usar no futuro para controlar expiracao de cadastro de motoristas. Remover se nunca sera usado.

**Nenhuma outra coluna e candidata a remocao** -- todas as demais colunas (religion, birthday, gender, relationship_status, chave_pix, etc.) sao usadas no codigo em formularios e telas de perfil, mesmo que atualmente sem dados preenchidos.

### Funcoes orfas candidatas a remocao

| Funcao | Motivo |
|--------|--------|
| `insert_poll_vote` | Referencia tabela `poll_votes` que nao existe mais. Nao e chamada em nenhum lugar do codigo. |
| `check_user_vote` | Mesma situacao -- depende de `poll_votes` inexistente. |
| `fetch_public_profiles` | Substituida pela view `profiles_public`. Nao e chamada no codigo. |

### Dados mockados/falsos

**NENHUM dado mockado encontrado.** Consultas por emails test/mock/fake/dummy/exemplo e nomes Teste/Mock/Dummy/Lorem retornaram 0 resultados. Os dados mockados ja foram removidos em migracoes anteriores (20260220050412, 20260220051130, 20260224211437).

---

## 3. ACOES APOS CONFIRMACAO

Apos sua aprovacao, executarei nesta ordem:

**Passo 1** -- Remover funcoes orfas:
- `DROP FUNCTION IF EXISTS public.insert_poll_vote`
- `DROP FUNCTION IF EXISTS public.check_user_vote`
- `DROP FUNCTION IF EXISTS public.fetch_public_profiles`

**Passo 2** -- (Opcional, com sua confirmacao) Remover coluna `drivers.expirado`

**Passo 3** -- Remover referencia a `account_recovery` das edge functions (`admin-delete-user` e `delete-user-account`) para evitar erros silenciosos

---

## 4. TABELAS SEM `updated_at` (precisam adicionar)

As seguintes tabelas nao possuem coluna `updated_at`:

| Tabela | Precisa de updated_at? |
|--------|----------------------|
| advertisements | Sim -- anuncios sao editados |
| bus_schedules | Sim -- horarios sao alterados |
| business_profiles | Sim -- perfis sao atualizados frequentemente |
| contact_categories | Opcional -- raramente editado (admin only) |
| contacts | Opcional -- raramente editado (admin only) |
| drivers | Sim -- perfis sao atualizados |
| notifications | Nao -- notificacoes sao imutaveis (apenas read=true) |
| pharmacy_shifts | Opcional -- admin only |
| pinned_drivers | Nao -- apenas insert/delete |
| review_likes | Nao -- apenas insert/delete |
| sell_item_reports | Nao -- apenas insert |
| subscription_plans | Opcional -- admin only |
| user_favorites | Nao -- apenas insert/delete |
| user_roles | Nao -- apenas insert/delete |
| whatsapp_verification_codes | Nao -- codigos expiram, nao sao editados |

Adicionarei `updated_at` + trigger nas tabelas marcadas "Sim" e opcionalmente nas "Opcional".

---

## 5. INDEXES FALTANTES

A cobertura de indexes esta excelente. Todos os campos usados em WHERE/JOIN frequentes ja possuem index. Apenas dois complementos menores:

| Index a criar | Motivo |
|---------------|--------|
| `idx_contacts_category_id` | JOIN com contact_categories |
| `idx_user_roles_user_id` | Consultado por has_role() em todas as policies RLS |

---

## 6. FOREIGN KEYS FORMAIS

Atualmente NAO existem foreign keys declaradas no schema public. As relacoes sao mantidas apenas por convencao. Adicionarei FKs formais:

| Tabela | Coluna | Referencia | ON DELETE |
|--------|--------|------------|-----------|
| profiles | id | auth.users(id) | CASCADE |
| user_roles | user_id | auth.users(id) | CASCADE |
| game_scores | user_id | auth.users(id) | CASCADE |
| notifications | user_id | (NAO adicionar FK -- aceita UUID zero para broadcast) |
| pinned_drivers | user_id | auth.users(id) | CASCADE |
| pinned_drivers | driver_id | drivers(id) | CASCADE |
| contacts | category_id | contact_categories(id) | SET NULL |
| sell_items | user_id | auth.users(id) | CASCADE |
| sell_item_payments | user_id | auth.users(id) | CASCADE |
| sell_item_reports | reporter_id | auth.users(id) | CASCADE |
| sell_item_reports | sell_item_id | sell_items(id) | CASCADE |
| review_likes | user_id | auth.users(id) | CASCADE |
| news | author_id | auth.users(id) | SET NULL |
| advertisements | user_id | auth.users(id) | SET NULL |

**NOTA IMPORTANTE:** FK para `auth.users` nao e recomendado pelo Supabase e pode causar problemas. A alternativa segura e manter sem FK formal para auth.users e usar apenas FK entre tabelas publicas (pinned_drivers.driver_id -> drivers.id, contacts.category_id -> contact_categories.id, sell_item_reports.sell_item_id -> sell_items.id).

---

## 7. COMENTARIOS

Todas as tabelas ja possuem comentarios (adicionados em migracoes anteriores). Adicionarei/atualizarei comentarios em TODAS as colunas de TODAS as tabelas, em portugues, seguindo o padrao solicitado.

---

## 8. TRIGGERS updated_at

Criarei o trigger `set_updated_at` nas tabelas que receberao a coluna `updated_at` (advertisements, bus_schedules, business_profiles, drivers) e confirmarei que as tabelas que ja tem (profiles, sell_items, news, game_scores, sell_item_payments, app_settings) possuem o trigger ativo.

---

## 9. ATUALIZACAO DO CODIGO

- Remover referencia a `account_recovery` em `delete-user-account/index.ts` e `admin-delete-user/index.ts`
- Atualizar edge functions com deploy automatico

---

## RESUMO DA MIGRACAO (estimativa)

A migracao sera dividida em partes para manter seguranca:

1. **Migracao 1:** DROP de funcoes orfas (insert_poll_vote, check_user_vote, fetch_public_profiles)
2. **Migracao 2:** ADD COLUMN updated_at + triggers nas tabelas que faltam
3. **Migracao 3:** CREATE INDEX nos 2 indexes faltantes
4. **Migracao 4:** ADD FOREIGN KEY nas relacoes entre tabelas publicas
5. **Migracao 5:** COMMENT ON COLUMN em todas as colunas de todas as tabelas
6. **Codigo:** Atualizar edge functions para remover referencia a account_recovery
7. **Documentacao:** Gerar relatorio final completo em markdown

Aguardo sua confirmacao para prosseguir com cada etapa.

