-- ============================================================
-- COMENTÁRIOS EM TABELAS E COLUNAS — todas as tabelas ativas
-- ============================================================

-- account_recovery
COMMENT ON TABLE public.account_recovery IS 'Backup de dados de conta para recuperação manual — armazena nome, email e senha codificada no momento do cadastro.';
COMMENT ON COLUMN public.account_recovery.user_id IS 'ID do usuário na tabela auth.users';
COMMENT ON COLUMN public.account_recovery.encoded_password IS 'Senha codificada (base64) para uso na recuperação manual — não é hash bcrypt';
COMMENT ON COLUMN public.account_recovery.whatsapp IS 'Número de WhatsApp para contato na recuperação';

-- advertisements
COMMENT ON TABLE public.advertisements IS 'Anúncios patrocinados exibidos na home — sorteados por peso (weight) com controle de expiração.';
COMMENT ON COLUMN public.advertisements.weight IS 'Peso para sorteio ponderado — quanto maior, mais frequente a exibição';
COMMENT ON COLUMN public.advertisements.active IS 'Se false, o anúncio não aparece para o público';
COMMENT ON COLUMN public.advertisements.deleted_at IS 'Soft delete — preenchido quando o anúncio é removido pelo usuário';
COMMENT ON COLUMN public.advertisements.redirect_url IS 'URL de destino ao clicar no anúncio';
COMMENT ON COLUMN public.advertisements.views IS 'Contador de impressões incrementado via função increment_ad_views()';
COMMENT ON COLUMN public.advertisements.clicks IS 'Contador de cliques incrementado via função increment_ad_clicks()';

-- app_settings
COMMENT ON TABLE public.app_settings IS 'Configurações globais do aplicativo — tabela singleton (sempre 1 registro com id=1).';
COMMENT ON COLUMN public.app_settings.maintenance_mode IS 'Se true, exibe a tela de manutenção para usuários não-admin';
COMMENT ON COLUMN public.app_settings.allow_admin_access IS 'Se true, admins conseguem acessar o app mesmo em modo manutenção';
COMMENT ON COLUMN public.app_settings.maintenance_end_time IS 'Previsão de fim da manutenção exibida na tela de manutenção';
COMMENT ON COLUMN public.app_settings.free_listings_enabled IS 'Se true, classificados são gratuitos (sem necessidade de pagamento)';
COMMENT ON COLUMN public.app_settings.game_enabled IS 'Se true, o jogo Stick Hero está disponível para os usuários';

-- bus_schedules
COMMENT ON TABLE public.bus_schedules IS 'Horários de ônibus intermunicipais — cada linha tem horários separados por seg_sex, sabado e domingo.';
COMMENT ON COLUMN public.bus_schedules.linha IS 'Nome ou número da linha de ônibus';
COMMENT ON COLUMN public.bus_schedules.horarios IS 'JSON com arrays de horários: {"seg_sex": ["06:00"], "sabado": [], "domingo": []}';
COMMENT ON COLUMN public.bus_schedules.ordem IS 'Ordem de exibição na listagem';

-- business_profiles
COMMENT ON TABLE public.business_profiles IS 'Perfis de comércios/empresas locais — acesso público via view business_profiles_public (omite dados sensíveis).';
COMMENT ON COLUMN public.business_profiles.business_id IS 'Chave primária auto-incrementada';
COMMENT ON COLUMN public.business_profiles.aprovado IS 'Se false, o comércio não aparece na listagem pública';
COMMENT ON COLUMN public.business_profiles.oculto IS 'Se true, oculta da listagem mesmo aprovado (usado pelo dono ou admin)';
COMMENT ON COLUMN public.business_profiles.slug IS 'URL amigável gerada automaticamente pelo trigger set_business_slug()';
COMMENT ON COLUMN public.business_profiles.ratings IS 'JSON com média, contagem e array de reviews: {"average": 4.5, "count": 10, "reviews": [...]}';
COMMENT ON COLUMN public.business_profiles.products IS 'Array JSON de produtos do cardápio/catálogo';
COMMENT ON COLUMN public.business_profiles.fotos IS 'Array JSON de URLs de fotos da galeria do comércio';
COMMENT ON COLUMN public.business_profiles.payment_history IS 'Histórico de pagamentos de assinatura: {"payments": [...], "total_spent": 0}';
COMMENT ON COLUMN public.business_profiles.data_expirar IS 'Data de expiração do plano ativo — após essa data o comércio fica suspenso';
COMMENT ON COLUMN public.business_profiles.plano_contratado IS 'Slug do plano de assinatura atual (referência a subscription_plans.slug)';
COMMENT ON COLUMN public.business_profiles.acesso_email IS 'Email alternativo com permissão de edição (além do user_id dono)';
COMMENT ON COLUMN public.business_profiles.analytics IS 'Dados de analytics do comércio (views, clicks por período)';

-- contact_categories
COMMENT ON TABLE public.contact_categories IS 'Categorias de contatos essenciais exibidas na página /essencial — ex: Saúde, Segurança, Educação.';
COMMENT ON COLUMN public.contact_categories.icon_name IS 'Nome do ícone Lucide React (ex: Phone, Shield, Heart)';
COMMENT ON COLUMN public.contact_categories.icon_color IS 'Classe Tailwind de cor do ícone (ex: text-blue-500)';
COMMENT ON COLUMN public.contact_categories.ordem IS 'Ordem de exibição na página';

-- contacts
COMMENT ON TABLE public.contacts IS 'Contatos essenciais da cidade — hospitais, delegacias, bombeiros, etc. Agrupados por contact_categories.';
COMMENT ON COLUMN public.contacts.category_id IS 'Referência à category_categories.id para agrupamento';
COMMENT ON COLUMN public.contacts.telefone IS 'Número de telefone principal (pode ser discado)';
COMMENT ON COLUMN public.contacts.whatsapp IS 'Número de WhatsApp — se preenchido, aparece botão de WhatsApp';
COMMENT ON COLUMN public.contacts.ordem IS 'Ordem dentro da categoria';

-- drivers
COMMENT ON TABLE public.drivers IS 'Motoristas/entregadores locais — acesso público via view drivers_public (omite CPF, CNH e email).';
COMMENT ON COLUMN public.drivers.available IS 'Se true, o motorista aparece como disponível na listagem';
COMMENT ON COLUMN public.drivers.ratings IS 'JSON com média, contagem e reviews — mesmo formato de business_profiles.ratings';
COMMENT ON COLUMN public.drivers.rating IS 'Média calculada do JSON ratings — mantida em sync pela função add_driver_rating()';
COMMENT ON COLUMN public.drivers.working_hours IS 'JSON com horários de trabalho por dia da semana';
COMMENT ON COLUMN public.drivers.acesso_email IS 'Email alternativo com permissão de edição do perfil';
COMMENT ON COLUMN public.drivers.expirado IS 'Campo legado de expiração — não tem lógica de negócio ativa; manter para compatibilidade';
COMMENT ON COLUMN public.drivers.cpf IS 'CPF do motorista — dado sensível, não exposto na view pública';
COMMENT ON COLUMN public.drivers.cnh_photo IS 'URL da foto da CNH — dado sensível, não exposto na view pública';
COMMENT ON COLUMN public.drivers.total_deliveries IS 'Contador de entregas realizadas';

-- game_scores
COMMENT ON TABLE public.game_scores IS 'Pontuações do jogo Stick Hero — um registro por usuário, atualizado a cada partida.';
COMMENT ON COLUMN public.game_scores.coins IS 'Total de moedas acumuladas (maior = melhor ranking)';
COMMENT ON COLUMN public.game_scores.level IS 'Nível textual do jogador (Novato, Intermediário, etc.)';
COMMENT ON COLUMN public.game_scores.oculta_game IS 'Se true, o usuário optou por não aparecer no ranking público';

-- news
COMMENT ON TABLE public.news IS 'Notícias publicadas — apenas jornalistas (funcao_user=jornalista) podem criar; admins têm controle total.';
COMMENT ON COLUMN public.news.is_active IS 'Se false, a notícia não aparece para o público';
COMMENT ON COLUMN public.news.slug IS 'URL amigável gerada automaticamente pelo trigger set_news_slug()';
COMMENT ON COLUMN public.news.images IS 'Array de URLs de imagens adicionais (galeria)';
COMMENT ON COLUMN public.news.subtitulo IS 'Subtítulo/chapéu da notícia exibido abaixo do título';
COMMENT ON COLUMN public.news.summary IS 'Resumo/descrição curta para listagem e SEO';
COMMENT ON COLUMN public.news.video_url IS 'URL de vídeo embutido (YouTube, etc.)';

-- notifications
COMMENT ON TABLE public.notifications IS 'Central de notificações dos usuários — suporta notificações individuais (user_id) e broadcast (todos=true ou user_id=uuid-zero).';
COMMENT ON COLUMN public.notifications.type IS 'Tipo visual: info | success | warning | error';
COMMENT ON COLUMN public.notifications.todos IS 'Se true, visível para todos os usuários (broadcast)';
COMMENT ON COLUMN public.notifications.can_delete IS 'Se false, o usuário não pode deletar esta notificação';
COMMENT ON COLUMN public.notifications.action_url IS 'URL de ação ao clicar na notificação (relativa ao app)';
COMMENT ON COLUMN public.notifications.related_type IS 'Tipo do objeto relacionado: sell_item | business | news | etc.';
COMMENT ON COLUMN public.notifications.related_id IS 'ID do objeto relacionado para deep linking';

-- pharmacy_shifts
COMMENT ON TABLE public.pharmacy_shifts IS 'Escala de plantão das farmácias — exibe qual farmácia está de plantão no período atual.';
COMMENT ON COLUMN public.pharmacy_shifts.data_inicio IS 'Início do período de plantão (date)';
COMMENT ON COLUMN public.pharmacy_shifts.data_fim IS 'Fim do período de plantão (date)';
COMMENT ON COLUMN public.pharmacy_shifts.active IS 'Se false, não aparece na listagem pública';
COMMENT ON COLUMN public.pharmacy_shifts.banner IS 'URL de imagem banner da farmácia';

-- pinned_drivers
COMMENT ON TABLE public.pinned_drivers IS 'Motoristas fixados (favoritos) por usuário — permite acesso rápido ao perfil na tela de motoristas.';
COMMENT ON COLUMN public.pinned_drivers.driver_id IS 'ID do motorista (referência a drivers.id)';

-- profiles
COMMENT ON TABLE public.profiles IS 'Perfis dos usuários autenticados — acesso público via view profiles_public (omite dados sensíveis). Criado automaticamente pelo trigger handle_new_user() no signup.';
COMMENT ON COLUMN public.profiles.id IS 'UUID do usuário — mesmo ID do auth.users';
COMMENT ON COLUMN public.profiles.username IS 'Nome de usuário único — gerado automaticamente no signup, pode ser editado uma vez';
COMMENT ON COLUMN public.profiles.name_changed IS 'Se true, o usuário já alterou o nome — impede segunda alteração';
COMMENT ON COLUMN public.profiles.funcao_user IS 'Função especial: jornalista | null — jornalistas podem criar notícias';
COMMENT ON COLUMN public.profiles.is_verified IS 'Se true, exibe badge de verificado — controlado pelo sistema de pagamento';
COMMENT ON COLUMN public.profiles.verified_expires_at IS 'Data de expiração do status verificado';
COMMENT ON COLUMN public.profiles.is_banned IS 'Se true, bloqueia o acesso do usuário ao app';
COMMENT ON COLUMN public.profiles.ban_reason IS 'Motivo do banimento exibido na tela de ban';
COMMENT ON COLUMN public.profiles.ban_image_url IS 'URL de imagem de evidência do banimento (usado pelo admin)';
COMMENT ON COLUMN public.profiles.banned_at IS 'Data/hora do banimento';
COMMENT ON COLUMN public.profiles.is_hidden IS 'Se true, o perfil não aparece na listagem pública de usuários';
COMMENT ON COLUMN public.profiles.ip_rede IS 'IP de rede registrado no último acesso (usado pelo admin para auditoria)';
COMMENT ON COLUMN public.profiles.theme_preference IS 'Preferência de tema: light | dark | system';
COMMENT ON COLUMN public.profiles.chave_pix IS 'Chave PIX do usuário — dado sensível, não exposto publicamente';
COMMENT ON COLUMN public.profiles.cpf IS 'CPF do usuário — dado sensível, não exposto publicamente';

-- review_likes
COMMENT ON TABLE public.review_likes IS 'Curtidas em avaliações de comércios — um like por usuário por review.';
COMMENT ON COLUMN public.review_likes.review_id IS 'ID da review dentro do JSON business_profiles.ratings.reviews[].id';
COMMENT ON COLUMN public.review_likes.business_id IS 'ID do comércio (referência a business_profiles.business_id)';
COMMENT ON COLUMN public.review_likes.reaction_type IS 'Tipo de reação: like | dislike (padrão: like)';

-- sell_item_payments
COMMENT ON TABLE public.sell_item_payments IS 'Pagamentos PIX de anúncios de classificados — gerados pela edge function create-sell-payment.';
COMMENT ON COLUMN public.sell_item_payments.sell_item_data IS 'Snapshot JSON dos dados do anúncio no momento do pagamento';
COMMENT ON COLUMN public.sell_item_payments.status IS 'Status do pagamento: pending | completed | expired | cancelled';
COMMENT ON COLUMN public.sell_item_payments.transaction_id IS 'ID da transação no gateway de pagamento (MisticPay)';
COMMENT ON COLUMN public.sell_item_payments.internal_transaction_id IS 'ID interno gerado pelo sistema para rastreamento';
COMMENT ON COLUMN public.sell_item_payments.copy_paste IS 'Código PIX copia-e-cola gerado pelo gateway';
COMMENT ON COLUMN public.sell_item_payments.qr_code_base64 IS 'QR Code PIX em base64 para exibição';

-- sell_item_reports
COMMENT ON TABLE public.sell_item_reports IS 'Denúncias de anúncios de classificados — após 10 denúncias o anúncio é ocultado automaticamente (trigger).';
COMMENT ON COLUMN public.sell_item_reports.sell_item_id IS 'ID do anúncio denunciado (referência a sell_items.id)';
COMMENT ON COLUMN public.sell_item_reports.reporter_id IS 'ID do usuário que fez a denúncia';
COMMENT ON COLUMN public.sell_item_reports.reason IS 'Motivo da denúncia selecionado pelo usuário';

-- sell_items
COMMENT ON TABLE public.sell_items IS 'Anúncios de classificados — itens à venda ou serviços. Exige pagamento PIX para ativação (quando free_listings_enabled=false).';
COMMENT ON COLUMN public.sell_items.seller_id IS 'ID do vendedor (alias de user_id — ambos presentes por compatibilidade histórica)';
COMMENT ON COLUMN public.sell_items.user_id IS 'ID do dono do anúncio — mesmo que seller_id';
COMMENT ON COLUMN public.sell_items.is_active IS 'Se false, o anúncio não aparece na listagem (ocultado por denúncias ou pelo admin)';
COMMENT ON COLUMN public.sell_items.is_sold IS 'Se true, marca o item como vendido (ainda aparece mas com badge "Vendido")';
COMMENT ON COLUMN public.sell_items.item_type IS 'Tipo do anúncio: produto | serviço | imóvel | veículo';
COMMENT ON COLUMN public.sell_items.seller_avatar IS 'URL do avatar do vendedor no momento da criação (snapshot)';

-- subscription_plans
COMMENT ON TABLE public.subscription_plans IS 'Planos de assinatura disponíveis para comércios — exibidos na tela de contratação.';
COMMENT ON COLUMN public.subscription_plans.slug IS 'Identificador único do plano (ex: basico, profissional, premium)';
COMMENT ON COLUMN public.subscription_plans.price IS 'Preço mensal em reais';
COMMENT ON COLUMN public.subscription_plans.features IS 'Array JSON de funcionalidades incluídas no plano';
COMMENT ON COLUMN public.subscription_plans.ordem IS 'Ordem de exibição na tela de planos';

-- user_favorites
COMMENT ON TABLE public.user_favorites IS 'Favoritos do usuário — snapshot desnormalizado de itens salvos (classificados, comércios, etc.) para exibição offline.';
COMMENT ON COLUMN public.user_favorites.item_type IS 'Tipo do item favoritado: sell_item | business | post | news';
COMMENT ON COLUMN public.user_favorites.item_id IS 'ID original do item na sua tabela de origem';
COMMENT ON COLUMN public.user_favorites.cover_image IS 'Imagem de capa do item (campo legado — não usado atualmente no frontend)';

-- user_roles
COMMENT ON TABLE public.user_roles IS 'Roles especiais de usuários — apenas admin e moderator são atribuídos (usuários comuns não têm registro aqui).';
COMMENT ON COLUMN public.user_roles.role IS 'Role do usuário: admin | moderator | user (enum app_role)';
COMMENT ON COLUMN public.user_roles.user_id IS 'ID do usuário (referência a profiles.id)';

-- whatsapp_verification_codes
COMMENT ON TABLE public.whatsapp_verification_codes IS 'Códigos OTP enviados via WhatsApp para autenticação — expiram em 5 minutos, máximo 3 tentativas.';
COMMENT ON COLUMN public.whatsapp_verification_codes.code IS 'Código de 6 dígitos enviado ao usuário';
COMMENT ON COLUMN public.whatsapp_verification_codes.phone IS 'Número de telefone que recebeu o código';
COMMENT ON COLUMN public.whatsapp_verification_codes.expires_at IS 'Timestamp de expiração do código (now() + 5 min)';
COMMENT ON COLUMN public.whatsapp_verification_codes.attempts IS 'Número de tentativas de verificação — bloqueado após 3';
COMMENT ON COLUMN public.whatsapp_verification_codes.verified IS 'Se true, o código foi validado com sucesso';