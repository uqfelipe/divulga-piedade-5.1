# 📚 Documentação Completa do Banco de Dados
## Projeto: Divulga Caratinga
## Última Organização: 27/02/2026

---

## 📊 Resumo do Banco

| Item | Quantidade |
|---|---|
| Tabelas ativas | 21 |
| Views (SECURITY DEFINER) | 4 |
| Funções SQL | ~35 |
| Triggers updated_at | 14 tabelas |
| Indexes personalizados | 16 |
| Foreign Keys | 3 |
| RLS ativo em todas as tabelas | ✅ |
| FORCE RLS ativo | ✅ |

---

## 🗑️ Histórico de Remoções

### Organização 27/02/2026
| Item | Tipo | Motivo |
|---|---|---|
| `insert_poll_vote()` | Função | Referenciava tabela `poll_votes` inexistente |
| `check_user_vote()` | Função | Referenciava tabela `poll_votes` inexistente |
| `fetch_public_profiles()` | Função | Substituída pela view `profiles_public` |
| Ref. `account_recovery` em edge functions | Código | Tabela já removida anteriormente |

### Organização 20/02/2026
| Item | Tipo | Motivo |
|---|---|---|
| `posts` | Tabela | Funcionalidade não implementada |
| `post_comments` | Tabela | Sem uso no frontend |
| `post_reactions` | Tabela | Sem uso no frontend |
| `poll_votes` | Tabela | Sem uso no frontend |
| `post_reports` | Tabela | Sem uso no frontend |
| `account_recovery` | Dados | 6 registros com emails falsos |

---

## 🔄 Triggers

| Tabela | Trigger | Função |
|---|---|---|
| profiles | set_updated_at | handle_updated_at() |
| sell_items | set_updated_at | handle_updated_at() |
| sell_item_payments | set_updated_at | handle_updated_at() |
| game_scores | set_updated_at | handle_updated_at() |
| news | set_updated_at | handle_updated_at() |
| app_settings | set_updated_at | handle_updated_at() |
| advertisements | set_updated_at | handle_updated_at() |
| bus_schedules | set_updated_at | handle_updated_at() |
| business_profiles | set_updated_at | handle_updated_at() |
| drivers | set_updated_at | handle_updated_at() |
| contact_categories | set_updated_at | handle_updated_at() |
| contacts | set_updated_at | handle_updated_at() |
| pharmacy_shifts | set_updated_at | handle_updated_at() |
| subscription_plans | set_updated_at | handle_updated_at() |
| business_profiles | set_business_slug | set_business_slug() |
| news | set_news_slug | set_news_slug() |
| sell_item_reports | auto_hide_sell_item | auto_hide_sell_item_on_reports() |
| sell_items | notify_seller_hidden | notify_seller_on_sell_item_hidden() |
| auth.users | auto_assign_admin | auto_assign_admin_on_signup() |
| auth.users | handle_new_user | handle_new_user() |

---

## 📈 Indexes

| Index | Tabela | Coluna | Propósito |
|---|---|---|---|
| idx_sell_items_user_id | sell_items | user_id | Consultas por vendedor |
| idx_sell_items_seller_id | sell_items | seller_id | Consultas por seller_id |
| idx_sell_items_is_active | sell_items | is_active | Filtro de anúncios ativos |
| idx_sell_item_payments_user_id | sell_item_payments | user_id | Consultas por usuário |
| idx_sell_item_payments_status | sell_item_payments | status | Filtro por status |
| idx_sell_item_reports_sell_item_id | sell_item_reports | sell_item_id | Consultas de denúncias |
| idx_sell_item_reports_reporter_id | sell_item_reports | reporter_id | Verificação duplicada |
| idx_advertisements_user_id | advertisements | user_id | Por anunciante |
| idx_business_profiles_user_id | business_profiles | user_id | Por dono |
| idx_drivers_user_id | drivers | user_id | Por motorista |
| idx_notifications_user_id | notifications | user_id | Por usuário |
| idx_user_favorites_user_id | user_favorites | user_id | Por usuário |
| idx_news_is_active | news | is_active | Notícias ativas |
| idx_news_author_id | news | author_id | Por autor |
| idx_contacts_category_id | contacts | category_id | JOIN com categorias |
| idx_user_roles_user_id | user_roles | user_id | has_role() em RLS |

---

## 🔗 Foreign Keys

| Tabela.Coluna | Referência | ON DELETE |
|---|---|---|
| pinned_drivers.driver_id | drivers(id) | CASCADE |
| contacts.category_id | contact_categories(id) | SET NULL |
| sell_item_reports.sell_item_id | sell_items(id) | CASCADE |

---

## 🛡️ Segurança

| Medida | Status |
|---|---|
| RLS ativo em todas as tabelas | ✅ |
| FORCE RLS em todas as tabelas | ✅ |
| REVOKE ALL + GRANT cirúrgico | ✅ |
| Views SECURITY DEFINER para dados públicos | ✅ |
| Service Role Key fora do frontend | ✅ |
| Operações críticas via Edge Functions | ✅ |

---

## 📋 Inventário das Tabelas

### profiles (35 colunas, ~8 registros)
Armazena o perfil de cada usuário. Relacionada com auth.users (1:1 por id).

| Coluna | Tipo | Descrição |
|---|---|---|
| id | uuid | PK — Mesmo UUID de auth.users |
| name | text | Nome completo |
| email | text | Email do auth.users |
| username | text | Handle único (/u/username) |
| avatar_url | text | Foto de perfil (bucket: avatars) |
| cover_url | text | Capa (bucket: profile-covers) |
| bio | text | Biografia |
| cpf | text | CPF (sensível) |
| whatsapp | text | WhatsApp (XX) XXXXX-XXXX |
| chave_pix | text | Chave Pix |
| birthday | text | Data de nascimento |
| gender | text | Gênero |
| religion | text | Religião |
| relationship_status | text | Estado civil |
| instagram | text | Instagram |
| street | text | Rua (sensível) |
| number | text | Número (sensível) |
| neighborhood | text | Bairro |
| city | jsonb | Cidades (array) |
| funcao_user | text | Função especial (jornalista) |
| ip_rede | text | Último IP |
| is_banned | boolean | Banido |
| ban_reason | text | Motivo do banimento |
| ban_image_url | text | Evidência |
| banned_at | timestamptz | Data do banimento |
| is_hidden | boolean | Oculto da listagem |
| is_verified | boolean | Selo verificado |
| verified_at | timestamptz | Data da verificação |
| verified_expires_at | timestamptz | Expiração do selo |
| sign_up_method | text | Método: email, google, apple |
| linked_providers | jsonb | Provedores vinculados |
| name_changed | boolean | Já alterou nome |
| theme_preference | text | light, dark, system |
| created_at | timestamptz | Criação |
| updated_at | timestamptz | Última atualização (trigger) |

---

### user_roles (4 colunas, ~5 registros)
Papéis de usuários. Usada em todas as políticas RLS.

| Coluna | Tipo | Descrição |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | UUID do usuário |
| role | app_role | admin, moderator, user |
| created_at | timestamptz | Data de atribuição |

---

### business_profiles (40 colunas, ~9 registros)
Perfis de negócios. Acesso público via view business_profiles_public.

| Coluna | Tipo | Descrição |
|---|---|---|
| business_id | integer | PK (auto-incremento) |
| user_id | uuid | Proprietário |
| name | text | Nome do negócio |
| slug | text | URL amigável (trigger) |
| category | text | Categoria |
| description | text | Descrição |
| avatar_url | text | Logo (bucket: business-images) |
| cover_image | text | Capa |
| phone/whatsapp/email | text | Contato |
| acesso_email | text | Email de acesso compartilhado |
| instagram/facebook/website | text | Redes sociais |
| address_* | text | Endereço (street, number, neighborhood, city, state, zip) |
| city | jsonb | Cidades de atuação |
| opening_hours | jsonb | Horários por dia |
| is_open | boolean | Aberto |
| delivery/takeout | boolean | Opções de entrega |
| accepts_pix/accepts_card | boolean | Formas de pagamento |
| products | jsonb | Catálogo [{id, name, price, image}] |
| fotos | jsonb | Galeria de fotos |
| ratings | jsonb | {average, count, reviews[]} |
| analytics | jsonb | Métricas |
| payment_history | jsonb | {payments[], total_spent} |
| plano_contratado | text | Plano atual |
| valor_assinatura | text | Valor assinatura |
| data_expirar | timestamptz | Expiração |
| aprovado | boolean | Aprovado pelo admin |
| oculto | boolean | Oculto |
| created_at | timestamptz | Criação |
| updated_at | timestamptz | Última atualização (trigger) |

---

### drivers (30 colunas, ~4 registros)
Perfis de motoristas. Acesso público via view drivers_public.

| Coluna | Tipo | Descrição |
|---|---|---|
| id | integer | PK (manual pelo admin) |
| user_id | uuid | Usuário vinculado |
| name | text | Nome |
| avatar_url/cover_image | text | Fotos |
| bio | text | Biografia |
| whatsapp/phone | text | Contato |
| cpf | text | CPF (sensível) |
| cnh_photo | text | CNH (bucket: driver-documents) |
| acesso_email | text | Email compartilhado |
| vehicle_* | text/int | type, brand, model, year, color, plate, photo |
| available | boolean | Disponível |
| rating | numeric | Nota média (1-5) |
| ratings | jsonb | {average, count, reviews[]} |
| total_deliveries | integer | Total entregas |
| working_hours | jsonb | Horários |
| city | jsonb | Cidades |
| street/number/neighborhood | text | Endereço |
| expirado | text | Controle de expiração (não utilizado) |
| created_at | timestamptz | Criação |
| updated_at | timestamptz | Última atualização (trigger) |

---

### advertisements (14 colunas, ~3 registros)
Anúncios publicitários na homepage.

| Coluna | Tipo | Descrição |
|---|---|---|
| id | integer | PK |
| user_id | uuid | Anunciante |
| title | text | Título |
| image_url | text | Imagem (bucket: advertisement-images) |
| link_url/redirect_url | text | URLs de destino |
| active | boolean | Ativo |
| views/clicks | integer | Contadores (RPC) |
| weight | integer | Peso para exibição |
| expires_at | timestamptz | Expiração |
| deleted_at | timestamptz | Soft-delete |
| created_at/updated_at | timestamptz | Datas |

---

### sell_items (19 colunas, ~1 registro)
Marketplace de classificados.

### sell_item_payments (13 colunas, ~1 registro)
Pagamentos Pix via MisticPay.

### sell_item_reports (5 colunas, ~0 registros)
Denúncias (10+ oculta automaticamente via trigger).

### news (13 colunas, ~0 registros)
Notícias por jornalistas/admins.

### notifications (12 colunas, ~0 registros)
Notificações do sistema (UUID zero = broadcast).

### game_scores (7 colunas, ~0 registros)
Pontuações do jogo Stick Hero.

### review_likes (6 colunas, ~0 registros)
Reações em avaliações de negócios.

### user_favorites (20 colunas, ~0 registros)
Itens favoritados (snapshot desnormalizado).

### pinned_drivers (4 colunas, ~0 registros)
Motoristas fixados pelo usuário.

### bus_schedules (10 colunas, ~1 registro)
Horários de ônibus.

### pharmacy_shifts (13 colunas, ~1 registro)
Plantões de farmácia.

### contacts (11 colunas, ~26 registros)
Telefones úteis da cidade.

### contact_categories (8 colunas, ~6 registros)
Categorias de telefones úteis.

### subscription_plans (10 colunas, ~4 registros)
Planos de assinatura para negócios.

### app_settings (10 colunas, 1 registro)
Configurações globais (singleton).

### whatsapp_verification_codes (7 colunas, ~5 registros)
Códigos de verificação WhatsApp (service_role only).

---

## 👁️ Views

| View | Descrição |
|---|---|
| profiles_public | Dados públicos de profiles (sem PII) |
| business_profiles_public | Dados públicos de negócios (sem dados financeiros) |
| drivers_public | Dados públicos de motoristas (sem CPF/CNH) |
| notifications_with_user | Notificações + dados básicos do perfil |

---

## ✅ Checklist da Organização 27/02/2026

- [x] Funções órfãs removidas (3)
- [x] updated_at + trigger em 14 tabelas
- [x] 2 indexes criados
- [x] 2 foreign keys criadas
- [x] Comentários em todas as tabelas e colunas (~250)
- [x] Edge functions atualizadas
- [x] Documentação atualizada
- [x] Nenhuma tabela/coluna/dado necessitou remoção
