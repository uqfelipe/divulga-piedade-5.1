-- ============================================================
-- MIGRAÇÃO 4: COMENTÁRIOS EM TABELAS (COMMENT ON TABLE)
-- ============================================================

COMMENT ON TABLE public.profiles IS 
'Armazena o perfil completo de cada usuário cadastrado no sistema. 
Utilizada em todas as telas de perfil, autenticação, admin e configurações. 
Relacionada com auth.users (1:1 via id), user_roles, notifications, sell_items, drivers e business_profiles. 
Contém dados públicos (name, avatar_url, bio) e dados sensíveis acessados via funções SECURITY DEFINER.';

COMMENT ON TABLE public.user_roles IS 
'Armazena os papéis (roles) de usuários com permissões especiais: admin e moderator. 
Utilizada no sistema de controle de acesso em todo o projeto via funções has_role(), is_admin(), is_moderator(). 
Relacionada com profiles (user_id). Usuários sem registro aqui têm role padrão "user".';

COMMENT ON TABLE public.business_profiles IS 
'Armazena os perfis completos dos comércios cadastrados na plataforma. 
Utilizada nas páginas de listagem de comércios, perfil de comércio, painel admin e gerenciamento de loja. 
Inclui dados de contato, horários, produtos (JSON), avaliações (JSON) e histórico de pagamentos (JSON). 
Acesso público via view business_profiles_public (SECURITY DEFINER).';

COMMENT ON TABLE public.drivers IS 
'Armazena os perfis dos motoristas/entregadores cadastrados. 
Utilizada nas páginas de listagem de motoristas, perfil de motorista, admin e edição de perfil. 
Contém dados do veículo, horários de trabalho e avaliações (JSON). 
Acesso público via view drivers_public (SECURITY DEFINER).';

COMMENT ON TABLE public.sell_items IS 
'Armazena os anúncios de venda/compra/troca do sistema de classificados. 
Utilizada no feed de classificados, criação e edição de anúncios, e painel admin. 
Relacionada com sell_item_payments (pagamento), sell_item_reports (denúncias) e user_favorites (favoritos). 
Anúncios ativos (is_active=true) são visíveis publicamente.';

COMMENT ON TABLE public.sell_item_payments IS 
'Armazena os pagamentos de anúncios no sistema de classificados (integração MisticPay/PIX). 
Utilizada no fluxo de pagamento de anúncios premium. 
Relacionada com sell_items (via sell_item_data JSON). 
Contém QR code, copy-paste PIX e status do pagamento.';

COMMENT ON TABLE public.sell_item_reports IS 
'Armazena denúncias de anúncios realizadas por usuários. 
Utilizada no sistema de moderação de conteúdo. 
Relacionada com sell_items (sell_item_id FK). 
Após 10 denúncias, o item é ocultado automaticamente via trigger.';

COMMENT ON TABLE public.notifications IS 
'Armazena as notificações enviadas aos usuários do sistema. 
Utilizada no hook useNotifications e componente de notificações. 
Suporta notificações individuais (user_id específico), globais (todos=true) e do sistema (user_id=UUID zero). 
Relacionada com profiles (user_id).';

COMMENT ON TABLE public.advertisements IS 
'Armazena os anúncios/propagandas exibidos na home e outras páginas. 
Utilizada no componente RandomAdvertisement e painel admin. 
Suporta peso de exibição (weight), contagem de views e cliques, e data de expiração. 
Relacionada com profiles (user_id do anunciante).';

COMMENT ON TABLE public.news IS 
'Armazena as notícias publicadas na plataforma. 
Utilizada nas páginas de listagem de notícias, detalhes de notícia e painel admin. 
Apenas usuários com funcao_user="jornalista" podem criar notícias. 
Suporta slug automático via trigger set_news_slug.';

COMMENT ON TABLE public.user_favorites IS 
'Armazena os itens favoritados pelos usuários (anúncios, comércios, posts). 
Utilizada no contexto FavoritesContext e página de favoritos. 
Desnormalizada: armazena snapshot dos dados do item no momento do favorito. 
Relacionada com profiles (user_id).';

COMMENT ON TABLE public.account_recovery IS 
'Armazena dados criptografados para recuperação de conta via WhatsApp. 
Utilizada no fluxo de cadastro (useSignupForm) para permitir recuperação de senha. 
Armazena senha codificada (encoded_password) para casos de perda de acesso ao email. 
Somente admins podem visualizar e deletar registros.';

COMMENT ON TABLE public.app_settings IS 
'Armazena as configurações globais da aplicação. 
Utilizada no contexto MaintenanceContext para controle de modo manutenção. 
Tabela singleton (sempre 1 registro, id=1). 
Contém: modo manutenção, acesso admin emergencial, classificados gratuitos e jogo habilitado.';

COMMENT ON TABLE public.bus_schedules IS 
'Armazena os horários das linhas de ônibus da cidade. 
Utilizada nas páginas de horários de ônibus e seção de essenciais. 
Horários armazenados em JSON separados por dia (seg_sex, sabado, domingo). 
Gerenciada exclusivamente por admins.';

COMMENT ON TABLE public.pharmacy_shifts IS 
'Armazena a escala de plantão das farmácias. 
Utilizada nas páginas de essenciais e componente PharmacyShiftSection na home. 
Registros com active=true e data válida são exibidos ao público. 
Gerenciada exclusivamente por admins.';

COMMENT ON TABLE public.contacts IS 
'Armazena os contatos de serviços essenciais da cidade (prefeitura, hospitais, etc.). 
Utilizada na página de serviços essenciais (AllServices). 
Relacionada com contact_categories (category_id FK). 
Gerenciada exclusivamente por admins.';

COMMENT ON TABLE public.contact_categories IS 
'Armazena as categorias dos contatos de serviços essenciais. 
Utilizada na página de serviços essenciais para agrupar os contatos. 
Relacionada com contacts (1:N). 
Gerenciada exclusivamente por admins.';

COMMENT ON TABLE public.subscription_plans IS 
'Armazena os planos de assinatura disponíveis para comércios. 
Utilizada nas páginas de renovação de plano e admin. 
Cada plano tem nome, preço, slug e lista de features (JSON). 
Gerenciada exclusivamente por admins.';

COMMENT ON TABLE public.whatsapp_verification_codes IS 
'Armazena os códigos de verificação enviados via WhatsApp para autenticação. 
Utilizada no fluxo de login/cadastro via WhatsApp (edge functions whatsapp-send-code e whatsapp-verify-code). 
Registros expiram automaticamente (expires_at). 
Contém contador de tentativas para prevenção de força bruta.';

COMMENT ON TABLE public.pinned_drivers IS 
'Armazena os motoristas fixados/favoritados por cada usuário. 
Utilizada na página de listagem de motoristas (AllDrivers) para destacar preferências. 
Relacionada com drivers (driver_id) e profiles (user_id). 
Cada usuário pode fixar múltiplos motoristas.';

COMMENT ON TABLE public.game_scores IS 
'Armazena a pontuação e nível de cada jogador no mini-jogo Stick Hero. 
Utilizada nas páginas do jogo e ranking de jogadores (GameRanking). 
Relacionada com profiles (user_id). 
Um registro por usuário; a função get_game_ranking() retorna o ranking público.';

COMMENT ON TABLE public.review_likes IS 
'Armazena as curtidas/reações em avaliações de comércios. 
Utilizada nos componentes de avaliação de comércios (ReviewLikeButton). 
Relacionada com business_profiles (business_id) e profiles (user_id). 
O review_id referencia o id da avaliação dentro do JSON ratings.reviews.';

-- ============================================================
-- COMENTÁRIOS NAS VIEWS
-- ============================================================

COMMENT ON VIEW public.business_profiles_public IS 
'View pública dos comércios aprovados e não ocultos. 
SECURITY DEFINER: retorna apenas colunas não-sensíveis (omite payment_history, acesso_email, analytics, valor_assinatura). 
Utilizada em todas as listagens públicas de comércios. 
Baseada em business_profiles com filtro aprovado=true e oculto≠true.';

COMMENT ON VIEW public.drivers_public IS 
'View pública dos motoristas cadastrados. 
SECURITY DEFINER: retorna apenas colunas não-sensíveis (omite cpf, cnh_photo, acesso_email, expirado). 
Utilizada em todas as listagens públicas de motoristas. 
Baseada em drivers sem filtro de status (todos os motoristas cadastrados são visíveis).';

-- ============================================================
-- MIGRAÇÃO 5: COMENTÁRIOS NAS COLUNAS PRINCIPAIS
-- ============================================================

-- profiles
COMMENT ON COLUMN public.profiles.id IS 'UUID do usuário — chave primária, referencia auth.users.id (1:1).';
COMMENT ON COLUMN public.profiles.name IS 'Nome completo do usuário. Obrigatório. Pode ser alterado apenas uma vez (controlado por name_changed).';
COMMENT ON COLUMN public.profiles.username IS 'Nome de usuário único (@ handle). Gerado automaticamente no cadastro via generate_username_from_name().';
COMMENT ON COLUMN public.profiles.email IS 'Email do usuário. Espelho de auth.users.email. Atualizado via trigger handle_new_user.';
COMMENT ON COLUMN public.profiles.avatar_url IS 'URL do avatar do usuário. Armazenado no bucket "avatars" do Supabase Storage.';
COMMENT ON COLUMN public.profiles.cover_url IS 'URL da imagem de capa do perfil. Armazenado no bucket "profile-covers".';
COMMENT ON COLUMN public.profiles.is_banned IS 'Se true, o usuário está banido e redirecionado para /banned. Gerenciado por admins.';
COMMENT ON COLUMN public.profiles.ban_reason IS 'Motivo do banimento, exibido na página /banned. Nulo se não banido.';
COMMENT ON COLUMN public.profiles.ban_image_url IS 'URL de imagem de evidência do banimento. Armazenada por admins.';
COMMENT ON COLUMN public.profiles.banned_at IS 'Timestamp do momento do banimento.';
COMMENT ON COLUMN public.profiles.is_verified IS 'Se true, exibe badge de verificado no perfil. Controlado por admins e pode expirar (verified_expires_at).';
COMMENT ON COLUMN public.profiles.verified_at IS 'Timestamp de quando a verificação foi concedida.';
COMMENT ON COLUMN public.profiles.verified_expires_at IS 'Data de expiração da verificação. Nulo = sem expiração.';
COMMENT ON COLUMN public.profiles.is_hidden IS 'Se true, o perfil não aparece na listagem pública de usuários.';
COMMENT ON COLUMN public.profiles.funcao_user IS 'Função especial do usuário. Valores: "jornalista" (pode criar notícias). Nulo = usuário comum.';
COMMENT ON COLUMN public.profiles.theme_preference IS 'Preferência de tema da interface. Valores: "light", "dark", "system". Padrão: "system".';
COMMENT ON COLUMN public.profiles.name_changed IS 'Se true, o usuário já alterou o nome uma vez e não pode alterar novamente (exceto via admin).';
COMMENT ON COLUMN public.profiles.ip_rede IS 'IP de rede do usuário, registrado para fins de segurança e moderação. Visível apenas para admins.';
COMMENT ON COLUMN public.profiles.whatsapp IS 'Número de WhatsApp do usuário com DDD. Visível apenas para o próprio usuário e admins.';
COMMENT ON COLUMN public.profiles.cpf IS 'CPF do usuário. Dado sensível — visível apenas para o próprio usuário e admins.';
COMMENT ON COLUMN public.profiles.chave_pix IS 'Chave PIX do usuário para recebimentos. Visível apenas para o próprio usuário e admins.';
COMMENT ON COLUMN public.profiles.updated_at IS 'Timestamp da última atualização do perfil. Atualizado automaticamente via trigger set_updated_at.';

-- business_profiles
COMMENT ON COLUMN public.business_profiles.business_id IS 'ID único do comércio (auto-incremento). Chave primária.';
COMMENT ON COLUMN public.business_profiles.user_id IS 'UUID do proprietário principal. Referencia profiles.id. Chave estrangeira implícita.';
COMMENT ON COLUMN public.business_profiles.acesso_email IS 'Email alternativo com acesso de edição ao comércio (sem ser o dono). Usado por funcionários autorizados.';
COMMENT ON COLUMN public.business_profiles.aprovado IS 'Se true, o comércio é exibido publicamente. Falso por padrão — admin deve aprovar.';
COMMENT ON COLUMN public.business_profiles.oculto IS 'Se true, o comércio fica oculto da listagem mesmo estando aprovado.';
COMMENT ON COLUMN public.business_profiles.slug IS 'URL amigável do comércio (ex: "padaria-do-joao"). Gerado automaticamente via set_business_slug trigger.';
COMMENT ON COLUMN public.business_profiles.ratings IS 'JSON com avaliações: {average, count, reviews[]}. Cada review tem id, user_id, rating, comment, response.';
COMMENT ON COLUMN public.business_profiles.products IS 'JSON com lista de produtos/serviços do comércio: [{id, name, price, description, image_url, category}].';
COMMENT ON COLUMN public.business_profiles.fotos IS 'JSON com galeria de fotos do comércio: [{url, caption}].';
COMMENT ON COLUMN public.business_profiles.opening_hours IS 'JSON com horários de funcionamento por dia da semana.';
COMMENT ON COLUMN public.business_profiles.payment_history IS 'JSON com histórico de pagamentos de assinatura: {payments[], total_spent}. Dado sensível — admin/dono apenas.';
COMMENT ON COLUMN public.business_profiles.analytics IS 'JSON com dados de analytics do comércio (views, cliques). Atualizado via edge function track-business-analytics.';
COMMENT ON COLUMN public.business_profiles.data_expirar IS 'Data de expiração do plano de assinatura. Após esta data, o comércio pode ser ocultado.';
COMMENT ON COLUMN public.business_profiles.plano_contratado IS 'Nome do plano de assinatura ativo (referencia subscription_plans.slug).';

-- sell_items
COMMENT ON COLUMN public.sell_items.id IS 'UUID único do anúncio. Chave primária.';
COMMENT ON COLUMN public.sell_items.user_id IS 'UUID do usuário que criou o anúncio. Referencia profiles.id.';
COMMENT ON COLUMN public.sell_items.seller_id IS 'UUID do vendedor (pode diferir de user_id em casos de representação). Referencia profiles.id.';
COMMENT ON COLUMN public.sell_items.is_active IS 'Se true, o anúncio é visível publicamente. False após 10+ denúncias (via trigger).';
COMMENT ON COLUMN public.sell_items.is_sold IS 'Se true, o item foi vendido. Exibe badge "Vendido" no anúncio.';
COMMENT ON COLUMN public.sell_items.item_type IS 'Tipo do anúncio. Valores: "venda", "compra", "troca", "doação", "serviço".';
COMMENT ON COLUMN public.sell_items.category IS 'Categoria do anúncio para filtros (ex: "Eletrônicos", "Imóveis", "Veículos").';
COMMENT ON COLUMN public.sell_items.images IS 'Array de URLs das imagens do anúncio. Armazenadas no bucket "product-images".';
COMMENT ON COLUMN public.sell_items.updated_at IS 'Timestamp da última atualização. Atualizado automaticamente via trigger set_updated_at.';

-- drivers
COMMENT ON COLUMN public.drivers.id IS 'ID único do motorista (inteiro). Chave primária — não é auto-incremento, definido manualmente.';
COMMENT ON COLUMN public.drivers.user_id IS 'UUID do usuário dono do perfil de motorista. Referencia profiles.id.';
COMMENT ON COLUMN public.drivers.acesso_email IS 'Email alternativo com permissão de edição do perfil de motorista.';
COMMENT ON COLUMN public.drivers.expirado IS 'Campo de texto indicando status de expiração (não tem lógica automatizada). Uso: anotação manual pelo admin.';
COMMENT ON COLUMN public.drivers.ratings IS 'JSON com avaliações: {average, count, reviews[]}. Gerenciado via funções add_driver_rating() e delete_driver_rating().';
COMMENT ON COLUMN public.drivers.rating IS 'Média numérica das avaliações (espelho calculado de ratings.average). Padrão: 5.0.';
COMMENT ON COLUMN public.drivers.working_hours IS 'JSON com horários de trabalho do motorista por dia da semana.';
COMMENT ON COLUMN public.drivers.cnh_photo IS 'URL da foto da CNH. Dado sensível — não exposto na view drivers_public.';
COMMENT ON COLUMN public.drivers.cpf IS 'CPF do motorista. Dado sensível — não exposto na view drivers_public.';

-- notifications
COMMENT ON COLUMN public.notifications.user_id IS 'UUID do destinatário. Use UUID zero (00000000-...) para notificações do sistema sem usuário específico.';
COMMENT ON COLUMN public.notifications.todos IS 'Se true, a notificação é exibida para TODOS os usuários (broadcast). Sobrepõe user_id.';
COMMENT ON COLUMN public.notifications.can_delete IS 'Se true, o usuário pode deletar esta notificação. False para notificações importantes do sistema.';
COMMENT ON COLUMN public.notifications.type IS 'Tipo visual da notificação. Valores: "info", "success", "warning", "error".';
COMMENT ON COLUMN public.notifications.related_type IS 'Tipo da entidade relacionada. Ex: "sell_item", "business", "news".';
COMMENT ON COLUMN public.notifications.related_id IS 'UUID da entidade relacionada (para navegação ao clicar na notificação).';
COMMENT ON COLUMN public.notifications.action_url IS 'URL de destino ao clicar na notificação (ex: "/sell-items/uuid").';

-- advertisements
COMMENT ON COLUMN public.advertisements.weight IS 'Peso de exibição aleatória (maior peso = mais frequente). Padrão: 1.';
COMMENT ON COLUMN public.advertisements.views IS 'Contador de visualizações. Incrementado via função increment_ad_views().';
COMMENT ON COLUMN public.advertisements.clicks IS 'Contador de cliques no anúncio. Incrementado via função increment_ad_clicks().';
COMMENT ON COLUMN public.advertisements.active IS 'Se true, o anúncio é exibido publicamente.';
COMMENT ON COLUMN public.advertisements.deleted_at IS 'Timestamp de soft-delete. Anúncios com deleted_at preenchido são ocultados sem remoção física.';
COMMENT ON COLUMN public.advertisements.expires_at IS 'Data de expiração do anúncio. Após esta data, pode ser filtrado.';
COMMENT ON COLUMN public.advertisements.redirect_url IS 'URL de redirecionamento ao clicar (pode diferir de link_url por tracking).';

-- sell_item_payments
COMMENT ON COLUMN public.sell_item_payments.sell_item_data IS 'Snapshot JSON dos dados do anúncio no momento do pagamento (título, preço, imagens, etc.).';
COMMENT ON COLUMN public.sell_item_payments.status IS 'Status do pagamento. Valores: "pending", "paid", "expired", "cancelled".';
COMMENT ON COLUMN public.sell_item_payments.qr_code_base64 IS 'QR code PIX em base64 para exibição na tela de pagamento.';
COMMENT ON COLUMN public.sell_item_payments.copy_paste IS 'Código copia-e-cola PIX para o pagamento.';
COMMENT ON COLUMN public.sell_item_payments.transaction_id IS 'ID da transação retornado pelo gateway MisticPay.';
COMMENT ON COLUMN public.sell_item_payments.internal_transaction_id IS 'ID interno gerado pelo sistema para rastreamento.';
COMMENT ON COLUMN public.sell_item_payments.updated_at IS 'Timestamp da última atualização. Atualizado via trigger set_updated_at.';

-- game_scores
COMMENT ON COLUMN public.game_scores.coins IS 'Total de moedas acumuladas no jogo Stick Hero.';
COMMENT ON COLUMN public.game_scores.level IS 'Nível/título do jogador baseado na pontuação. Ex: "Novato", "Profissional", "Lendário".';
COMMENT ON COLUMN public.game_scores.oculta_game IS 'Se true, o perfil do jogador é ocultado do ranking público.';
COMMENT ON COLUMN public.game_scores.updated_at IS 'Timestamp da última atualização da pontuação. Atualizado via trigger set_updated_at.';

-- news
COMMENT ON COLUMN public.news.author_id IS 'UUID do autor da notícia. Referencia profiles.id. Apenas jornalistas (funcao_user="jornalista") podem criar.';
COMMENT ON COLUMN public.news.slug IS 'URL amigável da notícia. Gerado automaticamente via trigger set_news_slug.';
COMMENT ON COLUMN public.news.is_active IS 'Se true, a notícia é visível publicamente. Admins podem desativar sem deletar.';
COMMENT ON COLUMN public.news.images IS 'Array de URLs de imagens adicionais da notícia.';
COMMENT ON COLUMN public.news.subtitulo IS 'Subtítulo da notícia exibido abaixo do título principal.';
COMMENT ON COLUMN public.news.video_url IS 'URL de vídeo embeddado na notícia (YouTube, etc.).';
COMMENT ON COLUMN public.news.updated_at IS 'Timestamp da última edição. Atualizado via trigger set_updated_at.';

-- app_settings
COMMENT ON COLUMN public.app_settings.maintenance_mode IS 'Se true, o app exibe tela de manutenção para usuários não-admin.';
COMMENT ON COLUMN public.app_settings.allow_admin_access IS 'Se true, admins conseguem acessar o app mesmo com maintenance_mode ativo.';
COMMENT ON COLUMN public.app_settings.maintenance_title IS 'Título exibido na tela de manutenção.';
COMMENT ON COLUMN public.app_settings.maintenance_message IS 'Mensagem exibida na tela de manutenção.';
COMMENT ON COLUMN public.app_settings.maintenance_end_time IS 'Previsão de término da manutenção exibida aos usuários.';
COMMENT ON COLUMN public.app_settings.free_listings_enabled IS 'Se true, usuários podem publicar anúncios sem pagamento.';
COMMENT ON COLUMN public.app_settings.game_enabled IS 'Se true, o mini-jogo Stick Hero está habilitado no app.';

-- whatsapp_verification_codes
COMMENT ON COLUMN public.whatsapp_verification_codes.phone IS 'Número de telefone/WhatsApp que recebeu o código (formato: 5511999999999).';
COMMENT ON COLUMN public.whatsapp_verification_codes.code IS 'Código de 6 dígitos enviado via WhatsApp.';
COMMENT ON COLUMN public.whatsapp_verification_codes.expires_at IS 'Timestamp de expiração do código. Códigos expirados são inválidos.';
COMMENT ON COLUMN public.whatsapp_verification_codes.attempts IS 'Contador de tentativas de validação. Limite para prevenção de força bruta.';
COMMENT ON COLUMN public.whatsapp_verification_codes.verified IS 'Se true, o código já foi utilizado com sucesso.';

-- subscription_plans
COMMENT ON COLUMN public.subscription_plans.slug IS 'Identificador único do plano em formato URL (ex: "basico", "profissional").';
COMMENT ON COLUMN public.subscription_plans.features IS 'JSON com lista de funcionalidades incluídas no plano: ["Feature 1", "Feature 2"].';
COMMENT ON COLUMN public.subscription_plans.ordem IS 'Ordem de exibição dos planos na página de preços.';
COMMENT ON COLUMN public.subscription_plans.price IS 'Preço mensal do plano em reais (BRL).';

-- bus_schedules
COMMENT ON COLUMN public.bus_schedules.linha IS 'Nome/número da linha de ônibus.';
COMMENT ON COLUMN public.bus_schedules.destino IS 'Destino final da linha de ônibus.';
COMMENT ON COLUMN public.bus_schedules.ponto_saida IS 'Ponto/local de partida da linha.';
COMMENT ON COLUMN public.bus_schedules.horarios IS 'JSON com horários por período: {seg_sex: ["06:00", "07:30"...], sabado: [...], domingo: [...]}.';
COMMENT ON COLUMN public.bus_schedules.observacao IS 'Observações adicionais sobre a linha (ex: "Não circula em feriados").';
COMMENT ON COLUMN public.bus_schedules.ordem IS 'Ordem de exibição das linhas na página de horários.';

-- pharmacy_shifts
COMMENT ON COLUMN public.pharmacy_shifts.farmacia_nome IS 'Nome da farmácia de plantão.';
COMMENT ON COLUMN public.pharmacy_shifts.data_inicio IS 'Data de início do plantão (inclusive).';
COMMENT ON COLUMN public.pharmacy_shifts.data_fim IS 'Data de fim do plantão (inclusive).';
COMMENT ON COLUMN public.pharmacy_shifts.horario_abertura IS 'Horário de abertura durante o plantão (ex: "08:00").';
COMMENT ON COLUMN public.pharmacy_shifts.horario_fechamento IS 'Horário de fechamento durante o plantão (ex: "22:00").';
COMMENT ON COLUMN public.pharmacy_shifts.banner IS 'URL de imagem/banner da farmácia para exibição na tela.';

-- account_recovery
COMMENT ON COLUMN public.account_recovery.user_id IS 'UUID do usuário. Referencia auth.users.id.';
COMMENT ON COLUMN public.account_recovery.encoded_password IS 'Senha codificada (não é hash BCrypt — é encoding reversível para recuperação). Tratada como dado sensível.';
COMMENT ON COLUMN public.account_recovery.avatar_url IS 'URL do avatar no momento do cadastro de recuperação.';

-- review_likes
COMMENT ON COLUMN public.review_likes.review_id IS 'ID da avaliação dentro do JSON ratings.reviews do business_profiles (não é FK de tabela).';
COMMENT ON COLUMN public.review_likes.business_id IS 'ID do comércio ao qual a avaliação pertence. Referencia business_profiles.business_id.';
COMMENT ON COLUMN public.review_likes.reaction_type IS 'Tipo de reação. Valores: "like", "helpful". Padrão: "like".';

-- contacts
COMMENT ON COLUMN public.contacts.nome IS 'Nome do serviço ou órgão de contato.';
COMMENT ON COLUMN public.contacts.telefone IS 'Telefone principal para contato.';
COMMENT ON COLUMN public.contacts.whatsapp IS 'Número de WhatsApp para contato direto (opcional).';
COMMENT ON COLUMN public.contacts.category_id IS 'ID da categoria do contato. Chave estrangeira para contact_categories.id.';
COMMENT ON COLUMN public.contacts.icon_name IS 'Nome do ícone Lucide a ser exibido (ex: "Phone", "Hospital", "Shield").';
COMMENT ON COLUMN public.contacts.ordem IS 'Ordem de exibição dentro da categoria.';

-- contact_categories
COMMENT ON COLUMN public.contact_categories.titulo IS 'Título da categoria exibido na interface (ex: "Saúde", "Segurança").';
COMMENT ON COLUMN public.contact_categories.icon_name IS 'Nome do ícone Lucide da categoria (ex: "Heart", "Shield", "Zap").';
COMMENT ON COLUMN public.contact_categories.icon_color IS 'Classe CSS de cor do ícone (ex: "text-blue-500", "text-red-500").';
COMMENT ON COLUMN public.contact_categories.ordem IS 'Ordem de exibição das categorias na página de essenciais.';

-- user_favorites
COMMENT ON COLUMN public.user_favorites.item_id IS 'UUID do item favoritado (referencia sell_items.id ou business_profiles.business_id).';
COMMENT ON COLUMN public.user_favorites.item_type IS 'Tipo do item favoritado. Valores: "sell_item", "business", "post".';
COMMENT ON COLUMN public.user_favorites.user_id IS 'UUID do usuário que favoritou. Referencia profiles.id.';

-- pinned_drivers
COMMENT ON COLUMN public.pinned_drivers.driver_id IS 'ID do motorista fixado. Referencia drivers.id.';
COMMENT ON COLUMN public.pinned_drivers.user_id IS 'UUID do usuário que fixou o motorista. Referencia profiles.id.';