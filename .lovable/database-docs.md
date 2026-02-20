# 📚 Documentação Completa do Banco de Dados
## Projeto: Divulga Piedade
## Data da Organização: 20/02/2026

---

## 📊 Resumo do Banco

| Item | Quantidade |
|---|---|
| Tabelas ativas | 22 |
| Views (SECURITY DEFINER) | 4 |
| Funções SQL | 32 |
| Triggers | 6 |
| Indexes criados | 14 |
| RLS ativo em todas as tabelas | ✅ |
| FORCE RLS ativo | ✅ |

---

## 🗑️ O Que Foi Removido Nesta Organização

### Tabelas Removidas
| Tabela | Motivo | Registros perdidos |
|---|---|---|
| `posts` | Sem uso no frontend, funcionalidade não implementada | 2 posts |
| `post_comments` | Sem uso no frontend, zerada | 0 |
| `post_reactions` | Sem uso no frontend | 4 reações |
| `poll_votes` | Sem uso no frontend | 2 votos |
| `post_reports` | Sem uso no frontend, zerada | 0 |

### Dados Mockados Removidos
| Tabela | Quantidade | Motivo |
|---|---|---|
| `account_recovery` | 6 registros | Emails com domínios gerados aleatoriamente (bwmyga.com, yzcalo.com, etc.) |
| `sell_items` | 1 registro | Anúncio "Pneu aro 14" com descrição "Postado somente para teste" |

---

## 🔄 Triggers Criados

| Tabela | Trigger | Função |
|---|---|---|
| `profiles` | `set_updated_at` | `handle_updated_at()` |
| `sell_items` | `set_updated_at` | `handle_updated_at()` |
| `sell_item_payments` | `set_updated_at` | `handle_updated_at()` |
| `game_scores` | `set_updated_at` | `handle_updated_at()` |
| `news` | `set_updated_at` | `handle_updated_at()` |
| `app_settings` | `set_updated_at` | `handle_updated_at()` |

---

## 📈 Indexes Criados

| Index | Tabela | Coluna | Propósito |
|---|---|---|---|
| `idx_sell_items_user_id` | `sell_items` | `user_id` | Consultas por vendedor |
| `idx_sell_items_seller_id` | `sell_items` | `seller_id` | Consultas por seller_id |
| `idx_sell_items_is_active` | `sell_items` | `is_active` | Filtro de anúncios ativos |
| `idx_sell_item_payments_user_id` | `sell_item_payments` | `user_id` | Consultas por usuário |
| `idx_sell_item_payments_status` | `sell_item_payments` | `status` | Filtro por status |
| `idx_sell_item_reports_sell_item_id` | `sell_item_reports` | `sell_item_id` | Consultas de denúncias |
| `idx_sell_item_reports_reporter_id` | `sell_item_reports` | `reporter_id` | Verificação de denúncia duplicada |
| `idx_advertisements_user_id` | `advertisements` | `user_id` | Consultas por anunciante |
| `idx_business_profiles_user_id` | `business_profiles` | `user_id` | Consultas por dono |
| `idx_drivers_user_id` | `drivers` | `user_id` | Consultas por motorista |
| `idx_notifications_user_id` | `notifications` | `user_id` | Consultas por usuário |
| `idx_user_favorites_user_id` | `user_favorites` | `user_id` | Consultas por usuário |
| `idx_news_is_active` | `news` | `is_active` | Filtro de notícias ativas |
| `idx_news_author_id` | `news` | `author_id` | Consultas por autor |

---

## 🛡️ Segurança Implementada

| Medida | Status |
|---|---|
| RLS ativo em todas as tabelas | ✅ |
| FORCE RLS em todas as tabelas | ✅ |
| REVOKE ALL + GRANT cirúrgico | ✅ |
| `user_roles` visível apenas pelo próprio usuário | ✅ |
| Views sensíveis via SECURITY DEFINER | ✅ |
| Service Role Key fora do frontend | ✅ |
| Operações críticas via Edge Functions | ✅ |

---

## 📋 Inventário Completo das Tabelas

---

### TABELA: `profiles`
**Descrição:** Armazena o perfil completo de cada usuário cadastrado. Relacionada com auth.users (1:1).  
**Registros:** ~14 | **Colunas:** 33

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária — espelha auth.users.id |
| `name` | text | Nome completo do usuário |
| `username` | text | @ handle único, gerado automaticamente |
| `email` | text | Email espelho de auth.users.email |
| `avatar_url` | text | URL do avatar (bucket: avatars) |
| `cover_url` | text | URL da capa (bucket: profile-covers) |
| `bio` | text | Biografia do usuário |
| `city` | text | Cidade do usuário |
| `neighborhood` | text | Bairro do usuário |
| `street` | text | Rua do usuário |
| `number` | text | Número do endereço |
| `birthday` | text | Data de nascimento |
| `gender` | text | Gênero |
| `religion` | text | Religião |
| `relationship_status` | text | Estado civil |
| `instagram` | text | @ do Instagram |
| `is_banned` | boolean | Se true, usuário banido → /banned |
| `ban_reason` | text | Motivo do banimento |
| `ban_image_url` | text | Evidência do banimento |
| `banned_at` | timestamptz | Data do banimento |
| `is_verified` | boolean | Badge de verificado |
| `verified_at` | timestamptz | Data da verificação |
| `verified_expires_at` | timestamptz | Expiração da verificação |
| `is_hidden` | boolean | Se true, não aparece na listagem |
| `funcao_user` | text | Função especial (ex: "jornalista") |
| `theme_preference` | text | "light", "dark" ou "system" |
| `name_changed` | boolean | Se true, nome já foi alterado uma vez |
| `ip_rede` | text | IP para fins de segurança (admin only) |
| `whatsapp` | text | WhatsApp (sensível, admin/dono) |
| `cpf` | text | CPF (sensível, admin/dono) |
| `chave_pix` | text | Chave PIX (sensível, admin/dono) |
| `created_at` | timestamptz | Data de cadastro |
| `updated_at` | timestamptz | Última atualização (trigger automático) |

---

### TABELA: `user_roles`
**Descrição:** Papéis especiais de usuários (admin, moderator). Usuários sem registro têm role "user" por padrão.  
**Registros:** ~1 | **Colunas:** 4

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | FK implícita → profiles.id |
| `role` | app_role | "admin" ou "moderator" |
| `created_at` | timestamptz | Data de atribuição |

---

### TABELA: `business_profiles`
**Descrição:** Perfis completos dos comércios. Acesso público via view business_profiles_public.  
**Registros:** ~22 | **Colunas:** 38

| Coluna | Tipo | Descrição |
|---|---|---|
| `business_id` | integer | Chave primária (auto-incremento) |
| `user_id` | uuid | Dono principal do comércio |
| `name` | text | Nome do comércio |
| `slug` | text | URL amigável (gerado automaticamente) |
| `category` | text | Categoria do comércio |
| `description` | text | Descrição do comércio |
| `avatar_url` | text | Logo do comércio |
| `cover_image` | text | Imagem de capa |
| `phone` | text | Telefone |
| `whatsapp` | text | WhatsApp |
| `email` | text | Email de contato |
| `instagram` | text | Instagram |
| `facebook` | text | Facebook |
| `website` | text | Website |
| `address_*` | text | Campos de endereço |
| `opening_hours` | jsonb | Horários por dia da semana |
| `is_open` | boolean | Se está aberto agora |
| `delivery` | boolean | Faz delivery |
| `takeout` | boolean | Faz retirada |
| `accepts_pix` | boolean | Aceita PIX |
| `accepts_card` | boolean | Aceita cartão |
| `products` | jsonb | Lista de produtos/serviços |
| `fotos` | jsonb | Galeria de fotos |
| `ratings` | jsonb | Avaliações: {average, count, reviews[]} |
| `aprovado` | boolean | Aprovado por admin para exibição |
| `oculto` | boolean | Oculto mesmo estando aprovado |
| `acesso_email` | text | Email alternativo de acesso (sensível) |
| `plano_contratado` | text | Slug do plano ativo |
| `data_expirar` | timestamptz | Expiração do plano |
| `valor_assinatura` | text | Valor da assinatura (sensível) |
| `payment_history` | jsonb | Histórico de pagamentos (sensível) |
| `analytics` | jsonb | Dados de analytics |
| `created_at` | timestamptz | Data de cadastro |

---

### TABELA: `drivers`
**Descrição:** Perfis de motoristas/entregadores. Acesso público via view drivers_public.  
**Registros:** ~5 | **Colunas:** 29

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | integer | Chave primária (definido manualmente) |
| `user_id` | uuid | FK → profiles.id |
| `name` | text | Nome do motorista |
| `avatar_url` | text | Foto do motorista |
| `cover_image` | text | Imagem de capa |
| `bio` | text | Biografia |
| `phone` | text | Telefone |
| `whatsapp` | text | WhatsApp |
| `city` | text | Cidade |
| `neighborhood` | text | Bairro |
| `vehicle_type` | text | Tipo de veículo |
| `vehicle_brand` | text | Marca |
| `vehicle_model` | text | Modelo |
| `vehicle_color` | text | Cor |
| `vehicle_plate` | text | Placa |
| `vehicle_year` | integer | Ano |
| `vehicle_photo` | text | Foto do veículo |
| `rating` | numeric | Média calculada das avaliações |
| `ratings` | jsonb | Avaliações: {average, count, reviews[]} |
| `total_deliveries` | integer | Total de entregas realizadas |
| `working_hours` | jsonb | Horários de trabalho |
| `available` | boolean | Disponível para serviços |
| `cpf` | text | CPF (sensível — não exposto na view) |
| `cnh_photo` | text | Foto da CNH (sensível) |
| `acesso_email` | text | Email alternativo de acesso |
| `expirado` | text | Anotação manual de expiração pelo admin |
| `created_at` | timestamptz | Data de cadastro |

---

### TABELA: `sell_items`
**Descrição:** Anúncios do sistema de classificados. Visíveis publicamente quando is_active=true.  
**Registros:** ~5 | **Colunas:** 18

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | Quem criou o anúncio |
| `seller_id` | uuid | Vendedor (pode diferir de user_id) |
| `title` | text | Título do anúncio |
| `description` | text | Descrição detalhada |
| `price` | numeric | Preço em reais |
| `item_type` | text | "venda", "compra", "troca", "doação", "serviço" |
| `category` | text | Categoria (ex: "Eletrônicos") |
| `location` | text | Localização do item |
| `whatsapp` | text | WhatsApp do vendedor |
| `images` | text[] | Array de URLs das imagens |
| `seller_name` | text | Nome do vendedor (desnormalizado) |
| `seller_avatar` | text | Avatar do vendedor (desnormalizado) |
| `is_active` | boolean | Visível publicamente (false após 10 denúncias) |
| `is_sold` | boolean | Marcado como vendido |
| `date` | timestamptz | Data de publicação |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Última atualização (trigger automático) |

---

### TABELA: `sell_item_payments`
**Descrição:** Pagamentos de anúncios via PIX (integração MisticPay).  
**Registros:** ~5 | **Colunas:** 13

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | FK → profiles.id |
| `sell_item_data` | jsonb | Snapshot do anúncio no momento do pagamento |
| `amount` | numeric | Valor em reais |
| `status` | text | "pending", "paid", "expired", "cancelled" |
| `transaction_id` | text | ID do gateway MisticPay |
| `internal_transaction_id` | text | ID interno do sistema |
| `qr_code_base64` | text | QR code PIX em base64 |
| `qr_code_url` | text | URL do QR code |
| `copy_paste` | text | Código copia-e-cola PIX |
| `paid_at` | timestamptz | Timestamp do pagamento |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Última atualização (trigger automático) |

---

### TABELA: `sell_item_reports`
**Descrição:** Denúncias de anúncios. Após 10 denúncias, o anúncio é ocultado automaticamente via trigger.  
**Registros:** ~2 | **Colunas:** 5

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `sell_item_id` | uuid | FK → sell_items.id |
| `reporter_id` | uuid | FK → profiles.id |
| `reason` | text | Motivo da denúncia |
| `created_at` | timestamptz | Data da denúncia |

---

### TABELA: `notifications`
**Descrição:** Notificações do sistema. Suporta individual, broadcast (todos=true) e sistema (UUID zero).  
**Registros:** ~10 | **Colunas:** 12

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | Destinatário (UUID zero = sistema) |
| `title` | text | Título da notificação |
| `message` | text | Conteúdo da notificação |
| `type` | text | "info", "success", "warning", "error" |
| `action_url` | text | URL de destino ao clicar |
| `related_type` | text | Tipo da entidade relacionada |
| `related_id` | uuid | ID da entidade relacionada |
| `read` | boolean | Se foi lida pelo usuário |
| `todos` | boolean | Se true, broadcast para todos |
| `can_delete` | boolean | Se o usuário pode deletar |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `advertisements`
**Descrição:** Anúncios/propagandas exibidos na home. Sistema de peso para exibição aleatória.  
**Registros:** ~4 | **Colunas:** 13

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | integer | Chave primária (auto-incremento) |
| `user_id` | uuid | FK → profiles.id do anunciante |
| `title` | text | Título do anúncio |
| `image_url` | text | URL da imagem |
| `link_url` | text | URL de destino |
| `redirect_url` | text | URL de redirecionamento com tracking |
| `weight` | integer | Peso de exibição aleatória |
| `views` | integer | Total de visualizações |
| `clicks` | integer | Total de cliques |
| `active` | boolean | Visível publicamente |
| `deleted_at` | timestamptz | Soft-delete |
| `expires_at` | timestamptz | Expiração do anúncio |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `news`
**Descrição:** Notícias publicadas por jornalistas. Slug gerado automaticamente.  
**Registros:** ~5 | **Colunas:** 12

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `author_id` | uuid | FK → profiles.id (deve ter funcao_user="jornalista") |
| `title` | text | Título da notícia |
| `subtitulo` | text | Subtítulo |
| `summary` | text | Resumo/lead |
| `slug` | text | URL amigável (gerado via trigger) |
| `image_url` | text | Imagem principal |
| `images` | text[] | Galeria de imagens adicionais |
| `video_url` | text | URL de vídeo embeddado |
| `is_active` | boolean | Visível publicamente |
| `created_at` | timestamptz | Data de publicação |
| `updated_at` | timestamptz | Última edição (trigger automático) |

---

### TABELA: `user_favorites`
**Descrição:** Itens favoritados pelos usuários. Desnormalizada com snapshot dos dados.  
**Registros:** ~3 | **Colunas:** 20

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | FK → profiles.id |
| `item_id` | uuid/text | ID do item favoritado |
| `item_type` | text | "sell_item", "business", "post" |
| `title` | text | Título do item (snapshot) |
| `description` | text | Descrição (snapshot) |
| `price` | numeric | Preço (snapshot) |
| `location` | text | Localização (snapshot) |
| `image` | text | Imagem principal (snapshot) |
| `avatar_url` | text | Avatar do dono (snapshot) |
| `seller` | text | Nome do vendedor (snapshot) |
| `author` | text | Autor (snapshot) |
| `author_avatar` | text | Avatar do autor (snapshot) |
| `content` | text | Conteúdo (snapshot) |
| `date` | timestamptz | Data do item (snapshot) |
| `has_poll` | boolean | Se tem enquete (snapshot) |
| `poll_question` | text | Pergunta da enquete (snapshot) |
| `poll_options` | text[] | Opções da enquete (snapshot) |
| `cover_image` | text | Imagem de capa (snapshot — coluna legada) |
| `created_at` | timestamptz | Data do favorito |

---

### TABELA: `account_recovery`
**Descrição:** Dados criptografados para recuperação de conta via WhatsApp. Somente admin pode acessar.  
**Registros:** ~17 | **Colunas:** 8

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | FK → auth.users.id |
| `name` | text | Nome do usuário |
| `email` | text | Email do usuário |
| `whatsapp` | text | WhatsApp do usuário |
| `avatar_url` | text | URL do avatar |
| `encoded_password` | text | Senha codificada (dado sensível) |
| `created_at` | timestamptz | Data de cadastro |

---

### TABELA: `app_settings`
**Descrição:** Configurações globais da aplicação. Tabela singleton (sempre 1 registro).  
**Registros:** 1 | **Colunas:** 10

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | integer | Sempre = 1 (singleton) |
| `maintenance_mode` | boolean | Modo manutenção ativo |
| `allow_admin_access` | boolean | Admins acessam mesmo em manutenção |
| `maintenance_title` | text | Título da tela de manutenção |
| `maintenance_message` | text | Mensagem da tela de manutenção |
| `maintenance_end_time` | timestamptz | Previsão de retorno |
| `free_listings_enabled` | boolean | Classificados gratuitos |
| `game_enabled` | boolean | Mini-jogo habilitado |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Última atualização (trigger automático) |

---

### TABELA: `bus_schedules`
**Descrição:** Horários das linhas de ônibus da cidade.  
**Registros:** ~1 | **Colunas:** 9

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `linha` | text | Nome/número da linha |
| `destino` | text | Destino final |
| `ponto_saida` | text | Ponto de partida |
| `horarios` | jsonb | {seg_sex: [...], sabado: [...], domingo: [...]} |
| `observacao` | text | Observações adicionais |
| `ordem` | integer | Ordem de exibição |
| `active` | boolean | Visível publicamente |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `pharmacy_shifts`
**Descrição:** Escala de plantão das farmácias da cidade.  
**Registros:** ~1 | **Colunas:** 12

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `farmacia_nome` | text | Nome da farmácia |
| `farmacia_endereco` | text | Endereço |
| `farmacia_telefone` | text | Telefone |
| `farmacia_whatsapp` | text | WhatsApp |
| `banner` | text | URL da imagem/banner |
| `data_inicio` | date | Início do plantão (inclusive) |
| `data_fim` | date | Fim do plantão (inclusive) |
| `horario_abertura` | text | Horário de abertura |
| `horario_fechamento` | text | Horário de fechamento |
| `active` | boolean | Visível publicamente |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `contacts`
**Descrição:** Contatos de serviços essenciais (prefeitura, hospitais, etc.) agrupados por categoria.  
**Registros:** ~26 | **Colunas:** 10

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `category_id` | integer | FK → contact_categories.id |
| `nome` | text | Nome do serviço/órgão |
| `descricao` | text | Descrição |
| `telefone` | text | Telefone principal |
| `whatsapp` | text | WhatsApp (opcional) |
| `icon_name` | text | Ícone Lucide (ex: "Phone") |
| `ordem` | integer | Ordem de exibição |
| `active` | boolean | Visível publicamente |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `contact_categories`
**Descrição:** Categorias dos serviços essenciais (Saúde, Segurança, etc.).  
**Registros:** ~6 | **Colunas:** 7

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | integer | Chave primária (auto-incremento) |
| `titulo` | text | Título da categoria |
| `icon_name` | text | Ícone Lucide da categoria |
| `icon_color` | text | Classe CSS de cor do ícone |
| `ordem` | integer | Ordem de exibição |
| `active` | boolean | Visível publicamente |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `subscription_plans`
**Descrição:** Planos de assinatura disponíveis para comércios.  
**Registros:** ~4 | **Colunas:** 9

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | integer | Chave primária (auto-incremento) |
| `slug` | text | Identificador único (ex: "basico") |
| `name` | text | Nome do plano |
| `description` | text | Descrição |
| `price` | numeric | Preço mensal em BRL |
| `features` | jsonb | Lista de funcionalidades incluídas |
| `ordem` | integer | Ordem de exibição |
| `active` | boolean | Disponível para contratação |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `whatsapp_verification_codes`
**Descrição:** Códigos de verificação para autenticação via WhatsApp. Expiram automaticamente.  
**Registros:** ~5 | **Colunas:** 7

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `phone` | text | Número WhatsApp (formato: 5511999999999) |
| `code` | text | Código de 6 dígitos |
| `expires_at` | timestamptz | Data de expiração |
| `attempts` | integer | Contador de tentativas |
| `verified` | boolean | Se já foi utilizado |
| `created_at` | timestamptz | Data de criação |

---

### TABELA: `pinned_drivers`
**Descrição:** Motoristas fixados/favoritados por usuários na listagem.  
**Registros:** ~0 | **Colunas:** 4

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | FK → profiles.id |
| `driver_id` | integer | FK → drivers.id |
| `created_at` | timestamptz | Data do pin |

---

### TABELA: `game_scores`
**Descrição:** Pontuação dos jogadores no mini-jogo Stick Hero. Um registro por usuário.  
**Registros:** ~1 | **Colunas:** 7

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | FK → profiles.id |
| `coins` | bigint | Total de moedas acumuladas |
| `level` | text | Nível/título do jogador |
| `oculta_game` | boolean | Se oculto do ranking público |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Última atualização (trigger automático) |

---

### TABELA: `review_likes`
**Descrição:** Curtidas em avaliações de comércios. O review_id aponta para o JSON ratings.reviews.  
**Registros:** ~1 | **Colunas:** 6

| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | uuid | Chave primária |
| `user_id` | uuid | FK → profiles.id |
| `business_id` | integer | FK → business_profiles.business_id |
| `review_id` | text | ID da avaliação dentro do JSON |
| `reaction_type` | text | "like" ou "helpful" |
| `created_at` | timestamptz | Data da curtida |

---

## 🔍 Views (SECURITY DEFINER)

### `profiles_public`
Expõe apenas campos não-sensíveis dos perfis: id, name, username, avatar_url, cover_url, bio, city, neighborhood, funcao_user, is_hidden, is_verified, created_at.

### `business_profiles_public`
Expõe comércios aprovados e não-ocultos sem dados sensíveis (omite: payment_history, acesso_email, analytics, valor_assinatura, aprovado).

### `drivers_public`
Expõe motoristas sem dados sensíveis (omite: cpf, cnh_photo, acesso_email, expirado).

### `notifications_with_user`
Junta notifications com profiles para retornar user_name, user_username, user_avatar junto com cada notificação.

---

## ✅ Checklist Final

- [x] Todas as tabelas desnecessárias foram removidas (5 tabelas de posts)
- [x] Dados mockados removidos (6 account_recovery + 1 sell_item)
- [x] Todas as tabelas têm comentário em português
- [x] Principais colunas têm comentário em português  
- [x] Triggers de updated_at configurados (6 tabelas)
- [x] 14 indexes criados nas colunas mais consultadas
- [x] FORCE RLS ativo em todas as tabelas
- [x] REVOKE/GRANT cirúrgico implementado
- [x] policy user_roles restrita ao próprio usuário
- [x] Service Role Key fora do frontend
- [x] Operações críticas via Edge Functions
- [x] Documentação final gerada
