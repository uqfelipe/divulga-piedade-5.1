
# Organização Completa do Banco de Dados — Diagnóstico e Plano

## Inventário Atual do Banco

**27 tabelas base + 4 views** — todas com RLS ativo.

| Tabela | Colunas | Registros | Comentário atual |
|---|---|---|---|
| account_recovery | 8 | 23 | Nenhum |
| advertisements | 13 | 4 | Nenhum |
| app_settings | 10 | 1 | Nenhum |
| bus_schedules | 9 | 1 | Nenhum |
| business_profiles | 38 | 22 | Nenhum |
| contact_categories | 7 | 6 | Nenhum |
| contacts | 10 | 26 | Nenhum |
| drivers | 29 | 5 | Nenhum |
| game_scores | 7 | 1 | Nenhum |
| news | 12 | 5 | Nenhum |
| notifications | 12 | 10 | Nenhum |
| pharmacy_shifts | 12 | 1 | Nenhum |
| pinned_drivers | 4 | 0 | Nenhum |
| poll_votes | 5 | 2 | Nenhum |
| post_comments | 6 | 0 | Nenhum |
| post_reactions | 5 | 4 | Nenhum |
| post_reports | 5 | 0 | Nenhum |
| posts | 14 | 2 | Nenhum |
| profiles | 33 | 14 | Nenhum |
| review_likes | 6 | 1 | Nenhum |
| sell_item_payments | 13 | 5 | Nenhum |
| sell_item_reports | 5 | 2 | Nenhum |
| sell_items | 18 | 6 | Nenhum |
| subscription_plans | 9 | 4 | Nenhum |
| user_favorites | 20 | 3 | Nenhum |
| user_roles | 4 | 1 | Nenhum |
| whatsapp_verification_codes | 7 | 5 | Nenhum |

**Views (SECURITY DEFINER — manter como estão):**
- `profiles_public` — já tem comentário
- `business_profiles_public` — sem comentário
- `drivers_public` — sem comentário
- `notifications_with_user` — já tem comentário

---

## Etapa 1 — O Que Não Será Removido e Por Quê

Antes de listar o que remover, é importante deixar claro o que precisa ficar:

**Tabelas com uso ATIVO no código:**

| Tabela | Onde é usada |
|---|---|
| `profiles` | Todo o sistema de usuários, auth, admin |
| `business_profiles` | Listagem, perfil de comércio, admin, manage-store |
| `drivers` | Perfil de motorista, admin, edição |
| `sell_items` | Feed de classificados, criação, edição |
| `sell_item_payments` | Pagamento de anúncio |
| `sell_item_reports` | Denúncias de anúncios |
| `user_favorites` | Contexto de favoritos (FavoritesContext.tsx) |
| `notifications` | Hook useNotifications |
| `user_roles` | Sistema de roles (admin/moderador) |
| `account_recovery` | Signup (useSignupForm.ts) |
| `advertisements` | Home, admin |
| `news` | Listagem de notícias |
| `bus_schedules` | Horários de ônibus |
| `pharmacy_shifts` | Escala de farmácias |
| `contacts` / `contact_categories` | Página de serviços essenciais |
| `subscription_plans` | Planos de assinatura |
| `app_settings` | Modo manutenção |
| `whatsapp_verification_codes` | Autenticação por WhatsApp |
| `pinned_drivers` | Motoristas fixados (AllDrivers.tsx) |
| `game_scores` | Ranking do jogo |

**Tabelas com uso PARCIAL/BAIXO mas presentes no banco:**
- `posts`, `post_comments`, `post_reactions`, `poll_votes`, `post_reports` — **não há referências diretas no código frontend atual** (apenas no `types.ts` gerado automaticamente e em `user_favorites` onde o tipo `post` é tratado). São 2 posts + 4 reactions + 2 poll_votes + 0 comments + 0 reports.

> **Decisão conservadora:** Estas tabelas serão **listadas como candidatas à remoção** mas a decisão final fica com você. Elas não têm código ativo que as use, mas podem ser funcionalidades planejadas.

---

## Etapa 2 — O Que Identificar para Remoção

### 2A. TABELAS — Nenhuma tabela deve ser removida automaticamente

**Candidatas que precisam de sua decisão:**

| Tabela | Registros | Situação | Recomendação |
|---|---|---|---|
| `posts` | 2 | Sem uso no código frontend | **Aguardar decisão** |
| `post_comments` | 0 | Sem uso, zerada | **Candidata a remoção** |
| `post_reactions` | 4 | Sem uso no código ativo | **Aguardar decisão** |
| `poll_votes` | 2 | Sem uso no código ativo | **Aguardar decisão** |
| `post_reports` | 0 | Sem uso, zerada | **Candidata a remoção** |

> Se o sistema de "posts/feed social" foi planejado mas não implementado, essas 5 tabelas podem ser removidas com segurança. **Os 2 posts existentes são conteúdo real** (não mock), então exige sua confirmação.

### 2B. COLUNAS — Candidatas à Remoção

| Tabela | Coluna | Motivo |
|---|---|---|
| `drivers` | `expirado` | Campo texto de expiração — no código é apenas uma string não validada, sem lógica de negócio associada |
| `user_favorites` | `cover_image` | Presente na tabela mas nunca é consultada nem exibida no frontend atualmente |

> **Nota:** Todas as outras colunas "suspeitas" foram verificadas e têm uso ativo. Ex: `ip_rede`, `ban_image_url`, `funcao_user`, `name_changed` — todas usadas no `AdminUsers.tsx`, `AuthContext.tsx` e `Profile.tsx`.

### 2C. DADOS MOCKADOS — Candidatos à Remoção

#### Na tabela `account_recovery` (dados de teste claramente falsos):
| ID | Nome | Email | Motivo |
|---|---|---|---|
| 8921e006 | Banana | 4xj6ztbjwb@bwmyga.com | Email gerado aleatoriamente + nome "Banana" |
| 27ddfc49 | Felipe Fernandes de Lana | yh7zjgz5uj@yzcalo.com | Email aleatório (domínio yzcalo.com) |
| cb09d054 | jojo todinho | yp0c9qnodz@cmhvzylmfc.com | Nome de teste + email aleatório |
| a6dc24c8 | tata vernec | 37q272q3tj@mrotzis.com | Email aleatório |
| 07781d86 | Felipe Fernandes de Lana | 7y49z5xf9u@mkzaso.com | Email aleatório |
| e96b08e6 | Felipe Fernandes de Lana | 3mmn96benm@mrotzis.com | Email aleatório |

> São 6 de 23 registros. Os 17 restantes têm emails reais (@gmail.com, etc.) e são registros legítimos de recuperação de conta.

#### Na tabela `sell_items`:
| ID | Título | Motivo |
|---|---|---|
| b127d5a4 | Pneu aro 14 | Descrição: "Postado somente para teste" |

#### Na tabela `profiles`:
- Nenhum dado claramente mockado — os 14 usuários têm aparência de cadastros reais. O usuário `felipectg@gmail.com` tem WhatsApp `33999999999` que pode ser fictício, mas o email é real.

#### Na tabela `user_favorites`:
- 1 favorito com URL do Unsplash (`avatar_url: https://images.unsplash.com/...`) indicando dado de business demo.

---

## Etapa 3 — Triggers `updated_at` Ausentes

A função `handle_updated_at()` existe mas **zero triggers** foram criados. As seguintes tabelas têm coluna `updated_at` mas não têm trigger:

- `profiles`, `sell_items`, `sell_item_payments`, `game_scores`, `post_comments`, `posts`, `news`

> Precisamos criar os triggers para essas 7 tabelas.

---

## Etapa 4 — Indexes Faltando

As seguintes colunas são usadas em filtros (WHERE/JOIN) mas não têm index:

| Tabela | Coluna | Impacto |
|---|---|---|
| `sell_items` | `user_id` | Consultas do vendedor |
| `sell_items` | `seller_id` | Consultas do vendedor |
| `sell_item_payments` | `user_id` | Consultas do usuário |
| `sell_item_reports` | `sell_item_id` | Consultas de denúncias |
| `sell_item_reports` | `reporter_id` | Verificação de denúncia duplicada |
| `advertisements` | `user_id` | Consultas do anunciante |
| `business_profiles` | `user_id` | Consultas do dono |
| `drivers` | `user_id` | Consultas do motorista |
| `post_reactions` | `user_id` / `post_id` | Consultas de reações |
| `post_reports` | `post_id` / `reporter_id` | Consultas de denúncias |

---

## O Que Será Feito — Plano Completo

### Fase 0 — Aguardar Sua Decisão (NÃO executar automaticamente)
- Remoção das tabelas `posts`, `post_comments`, `post_reactions`, `poll_votes`, `post_reports`

### Fase 1 — Limpeza de Dados Mockados (precisa de confirmação)
**DELETE com WHERE preciso:**
```sql
-- 6 registros de account_recovery com emails falsos
DELETE FROM account_recovery WHERE id IN ('8921e006-...', '27ddfc49-...', ...);

-- 1 sell_item de teste
DELETE FROM sell_items WHERE id = 'b127d5a4-330c-42fd-8714-b0176dfdb650';
```

### Fase 2 — Criação de Triggers `updated_at`
```sql
-- Criar triggers nas 7 tabelas que têm updated_at mas sem trigger
```

### Fase 3 — Criação de Indexes Faltando (10 indexes)
```sql
CREATE INDEX IF NOT EXISTS idx_sell_items_user_id ON public.sell_items(user_id);
CREATE INDEX IF NOT EXISTS idx_sell_items_seller_id ON public.sell_items(seller_id);
-- ... etc
```

### Fase 4 — Comentários em Todas as Tabelas e Colunas
SQL de COMMENT ON TABLE para todas as 27 tabelas + COMMENT ON COLUMN para as principais colunas de cada tabela.

### Fase 5 — Documentação Final em Markdown

---

## Coluna `updated_at` Faltando em Algumas Tabelas

As tabelas abaixo **não têm** a coluna `updated_at` (e portanto não precisam de trigger):
- `account_recovery`, `advertisements`, `bus_schedules`, `contact_categories`, `contacts`, `drivers`, `notifications`, `pharmacy_shifts`, `pinned_drivers`, `poll_votes`, `post_reactions`, `post_reports`, `review_likes`, `sell_item_reports`, `subscription_plans`, `user_favorites`, `user_roles`, `whatsapp_verification_codes`

> Adicionar `updated_at` a TODAS essas tabelas seria uma mudança arriscada (pode quebrar inserts existentes). Será adicionado apenas onde faz sentido de negócio.

---

## Resumo: O Que Precisa da Sua Confirmação

| Item | Ação | Impacto |
|---|---|---|
| 5 tabelas de posts/feed | Remoção completa | 2 posts, 4 reactions, 2 poll_votes perderiam dados |
| 6 registros account_recovery com emails falsos | DELETE | Sem impacto funcional |
| 1 sell_item de teste ("Pneu aro 14") | DELETE | Remove anúncio de teste |

---

## O Que Será Executado Sem Necessidade de Confirmação

| Item | Etapas |
|---|---|
| Triggers `updated_at` (7 tabelas) | 1 migration SQL |
| Indexes faltando (10 novos indexes) | 1 migration SQL |
| COMMENT em tabelas e colunas (27 tabelas) | 1 migration SQL |
| Documentação Markdown gerada | Entregue em arquivo `.lovable/plan.md` |

---

## Arquivos Modificados

| Arquivo | Tipo | Mudança |
|---|---|---|
| Nova migration SQL | SQL | Triggers `updated_at` + indexes |
| Nova migration SQL | SQL | Comentários em tabelas e colunas |
| `.lovable/database-docs.md` | Markdown | Documentação completa do banco |

Zero mudanças de código TypeScript/React.

---

## Antes de Aprovar — Confirme as 3 Decisões

**Decisão 1:** Remover as 5 tabelas de posts? (`posts`, `post_comments`, `post_reactions`, `poll_votes`, `post_reports`)
- **Sim** → Remove tudo (2 posts e 4 reactions de dados reais serão perdidos)
- **Não** → Mantém as tabelas para uso futuro

**Decisão 2:** Deletar os 6 registros de `account_recovery` com emails claramente falsos/gerados?
- **Sim** → Limpeza dos 6 registros
- **Não** → Mantém todos os 23

**Decisão 3:** Deletar o sell_item de teste "Pneu aro 14" (descrição: "Postado somente para teste")?
- **Sim** → Remove 1 anúncio
- **Não** → Mantém

Ao aprovar este plano, informe suas respostas para as 3 decisões acima que a execução começará pelos triggers, indexes e comentários — e as remoções só acontecerão com sua confirmação explícita nas respostas.
