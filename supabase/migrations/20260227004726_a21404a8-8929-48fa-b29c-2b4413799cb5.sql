-- Migração 4c: Comentários restantes (sell_items, sell_item_payments, sell_item_reports, news, review_likes, user_favorites, pinned_drivers, bus_schedules, pharmacy_shifts, contacts, contact_categories, subscription_plans, app_settings, whatsapp_verification_codes)

-- === sell_items ===
COMMENT ON TABLE public.sell_items IS 'Armazena anúncios de venda/doação do marketplace. Utilizada nas telas de classificados. Criada em 2025.';
COMMENT ON COLUMN public.sell_items.id IS 'Identificador único do item.';
COMMENT ON COLUMN public.sell_items.user_id IS 'UUID do criador do anúncio.';
COMMENT ON COLUMN public.sell_items.seller_id IS 'UUID do vendedor (pode diferir de user_id em migrações antigas).';
COMMENT ON COLUMN public.sell_items.title IS 'Título do anúncio de venda.';
COMMENT ON COLUMN public.sell_items.description IS 'Descrição detalhada do item.';
COMMENT ON COLUMN public.sell_items.price IS 'Preço do item em reais. Null para doações.';
COMMENT ON COLUMN public.sell_items.category IS 'Categoria do item (eletrônicos, móveis, roupas, etc).';
COMMENT ON COLUMN public.sell_items.item_type IS 'Tipo: venda ou doação.';
COMMENT ON COLUMN public.sell_items.images IS 'Array de URLs das fotos do item.';
COMMENT ON COLUMN public.sell_items.location IS 'Localização/bairro do vendedor.';
COMMENT ON COLUMN public.sell_items.city IS 'Cidades do item. Array JSONB.';
COMMENT ON COLUMN public.sell_items.whatsapp IS 'WhatsApp do vendedor para contato.';
COMMENT ON COLUMN public.sell_items.seller_name IS 'Nome do vendedor. Snapshot no momento da criação.';
COMMENT ON COLUMN public.sell_items.seller_avatar IS 'Avatar do vendedor. Snapshot no momento da criação.';
COMMENT ON COLUMN public.sell_items.is_active IS 'Se o item está ativo. False quando ocultado por denúncias. Default: true.';
COMMENT ON COLUMN public.sell_items.is_sold IS 'Se o item foi vendido/doado. Default: false.';
COMMENT ON COLUMN public.sell_items.date IS 'Data de publicação do anúncio.';
COMMENT ON COLUMN public.sell_items.created_at IS 'Data de criação do registro.';
COMMENT ON COLUMN public.sell_items.updated_at IS 'Data da última atualização. Trigger automático.';

-- === sell_item_payments ===
COMMENT ON TABLE public.sell_item_payments IS 'Armazena pagamentos para publicação de anúncios no marketplace. Integração com MisticPay. Criada em 2025.';
COMMENT ON COLUMN public.sell_item_payments.id IS 'Identificador único do pagamento.';
COMMENT ON COLUMN public.sell_item_payments.user_id IS 'UUID do pagador.';
COMMENT ON COLUMN public.sell_item_payments.amount IS 'Valor do pagamento em reais.';
COMMENT ON COLUMN public.sell_item_payments.status IS 'Status: pending, paid, expired, cancelled.';
COMMENT ON COLUMN public.sell_item_payments.sell_item_data IS 'Dados do item a ser publicado após pagamento. JSONB.';
COMMENT ON COLUMN public.sell_item_payments.transaction_id IS 'ID da transação no gateway de pagamento.';
COMMENT ON COLUMN public.sell_item_payments.internal_transaction_id IS 'ID interno da transação no MisticPay.';
COMMENT ON COLUMN public.sell_item_payments.qr_code_base64 IS 'QR Code Pix em base64.';
COMMENT ON COLUMN public.sell_item_payments.qr_code_url IS 'URL do QR Code Pix.';
COMMENT ON COLUMN public.sell_item_payments.copy_paste IS 'Código Pix copia-e-cola.';
COMMENT ON COLUMN public.sell_item_payments.paid_at IS 'Data do pagamento confirmado.';
COMMENT ON COLUMN public.sell_item_payments.created_at IS 'Data de criação do pagamento.';
COMMENT ON COLUMN public.sell_item_payments.updated_at IS 'Data da última atualização. Trigger automático.';

-- === sell_item_reports ===
COMMENT ON TABLE public.sell_item_reports IS 'Armazena denúncias de itens do marketplace. 10+ denúncias ocultam o item automaticamente. Criada em 2025.';
COMMENT ON COLUMN public.sell_item_reports.id IS 'Identificador único da denúncia.';
COMMENT ON COLUMN public.sell_item_reports.sell_item_id IS 'UUID do item denunciado. FK para sell_items.';
COMMENT ON COLUMN public.sell_item_reports.reporter_id IS 'UUID do denunciante.';
COMMENT ON COLUMN public.sell_item_reports.reason IS 'Motivo da denúncia.';
COMMENT ON COLUMN public.sell_item_reports.created_at IS 'Data da denúncia.';

-- === news ===
COMMENT ON TABLE public.news IS 'Armazena notícias publicadas por jornalistas e admins. Utilizada na homepage e tela de notícias. Criada em 2025.';
COMMENT ON COLUMN public.news.id IS 'Identificador único da notícia.';
COMMENT ON COLUMN public.news.author_id IS 'UUID do autor. Referência a auth.users.';
COMMENT ON COLUMN public.news.title IS 'Título da notícia.';
COMMENT ON COLUMN public.news.slug IS 'Slug para URL amigável. Gerado automaticamente por trigger.';
COMMENT ON COLUMN public.news.summary IS 'Resumo/corpo principal da notícia.';
COMMENT ON COLUMN public.news.subtitulo IS 'Subtítulo da notícia.';
COMMENT ON COLUMN public.news.image_url IS 'URL da imagem principal da notícia.';
COMMENT ON COLUMN public.news.images IS 'Array de URLs de imagens adicionais.';
COMMENT ON COLUMN public.news.video_url IS 'URL de vídeo incorporado (YouTube, etc).';
COMMENT ON COLUMN public.news.city IS 'Cidades da notícia. Array JSONB.';
COMMENT ON COLUMN public.news.is_active IS 'Se a notícia está ativa. Default: true.';
COMMENT ON COLUMN public.news.created_at IS 'Data de publicação.';
COMMENT ON COLUMN public.news.updated_at IS 'Data da última edição. Trigger automático.';

-- === review_likes ===
COMMENT ON TABLE public.review_likes IS 'Armazena reações (likes) em avaliações de negócios. Utilizada no perfil de negócios. Criada em 2025.';
COMMENT ON COLUMN public.review_likes.id IS 'Identificador único da reação.';
COMMENT ON COLUMN public.review_likes.user_id IS 'UUID do usuário que reagiu.';
COMMENT ON COLUMN public.review_likes.business_id IS 'ID do negócio da avaliação.';
COMMENT ON COLUMN public.review_likes.review_id IS 'ID da avaliação dentro do JSONB de ratings.';
COMMENT ON COLUMN public.review_likes.reaction_type IS 'Tipo de reação. Valores: like, dislike. Default: like.';
COMMENT ON COLUMN public.review_likes.created_at IS 'Data da reação.';

-- === user_favorites ===
COMMENT ON TABLE public.user_favorites IS 'Armazena itens favoritados pelo usuário. Tipos: sell_item, news, business, driver. Criada em 2025.';
COMMENT ON COLUMN public.user_favorites.id IS 'Identificador único do favorito.';
COMMENT ON COLUMN public.user_favorites.user_id IS 'UUID do usuário que favoritou.';
COMMENT ON COLUMN public.user_favorites.item_id IS 'ID do item favoritado (pode ser UUID ou inteiro como string).';
COMMENT ON COLUMN public.user_favorites.item_type IS 'Tipo do item: sell_item, news, business, driver.';
COMMENT ON COLUMN public.user_favorites.title IS 'Título do item. Snapshot.';
COMMENT ON COLUMN public.user_favorites.description IS 'Descrição do item. Snapshot.';
COMMENT ON COLUMN public.user_favorites.image IS 'Imagem principal do item. Snapshot.';
COMMENT ON COLUMN public.user_favorites.avatar_url IS 'Avatar relacionado ao item. Snapshot.';
COMMENT ON COLUMN public.user_favorites.cover_image IS 'Capa do item. Snapshot.';
COMMENT ON COLUMN public.user_favorites.price IS 'Preço do item. Snapshot para sell_items.';
COMMENT ON COLUMN public.user_favorites.location IS 'Localização do item. Snapshot.';
COMMENT ON COLUMN public.user_favorites.seller IS 'Nome do vendedor. Snapshot.';
COMMENT ON COLUMN public.user_favorites.author IS 'Autor do item. Snapshot para news.';
COMMENT ON COLUMN public.user_favorites.author_avatar IS 'Avatar do autor. Snapshot.';
COMMENT ON COLUMN public.user_favorites.content IS 'Conteúdo textual. Snapshot.';
COMMENT ON COLUMN public.user_favorites.date IS 'Data do item. Snapshot.';
COMMENT ON COLUMN public.user_favorites.has_poll IS 'Se o item tem enquete. Legacy, não utilizado.';
COMMENT ON COLUMN public.user_favorites.poll_question IS 'Pergunta da enquete. Legacy, não utilizado.';
COMMENT ON COLUMN public.user_favorites.poll_options IS 'Opções da enquete. Legacy, não utilizado.';
COMMENT ON COLUMN public.user_favorites.created_at IS 'Data em que o item foi favoritado.';

-- === pinned_drivers ===
COMMENT ON TABLE public.pinned_drivers IS 'Armazena motoristas fixados pelo usuário na tela de motoristas. Criada em 2025.';
COMMENT ON COLUMN public.pinned_drivers.id IS 'Identificador único do pin.';
COMMENT ON COLUMN public.pinned_drivers.user_id IS 'UUID do usuário.';
COMMENT ON COLUMN public.pinned_drivers.driver_id IS 'ID do motorista fixado. FK para drivers.';
COMMENT ON COLUMN public.pinned_drivers.created_at IS 'Data do pin.';

-- === bus_schedules ===
COMMENT ON TABLE public.bus_schedules IS 'Armazena horários de ônibus. Utilizada na tela Essencial. Gerenciada pelo admin. Criada em 2025.';
COMMENT ON COLUMN public.bus_schedules.id IS 'Identificador único da linha.';
COMMENT ON COLUMN public.bus_schedules.linha IS 'Nome/número da linha de ônibus.';
COMMENT ON COLUMN public.bus_schedules.destino IS 'Destino final da linha.';
COMMENT ON COLUMN public.bus_schedules.ponto_saida IS 'Ponto de saída/partida.';
COMMENT ON COLUMN public.bus_schedules.horarios IS 'Horários por dia. JSONB com {seg_sex[], sabado[], domingo[]}.';
COMMENT ON COLUMN public.bus_schedules.observacao IS 'Observações sobre a linha (feriados, exceções, etc).';
COMMENT ON COLUMN public.bus_schedules.ordem IS 'Ordem de exibição na listagem.';
COMMENT ON COLUMN public.bus_schedules.active IS 'Se a linha está ativa. Default: true.';
COMMENT ON COLUMN public.bus_schedules.created_at IS 'Data de criação.';
COMMENT ON COLUMN public.bus_schedules.updated_at IS 'Data da última atualização. Trigger automático.';

-- === pharmacy_shifts ===
COMMENT ON TABLE public.pharmacy_shifts IS 'Armazena plantões de farmácia. Utilizada na homepage e tela Essencial. Criada em 2025.';
COMMENT ON COLUMN public.pharmacy_shifts.id IS 'Identificador único do plantão.';
COMMENT ON COLUMN public.pharmacy_shifts.farmacia_nome IS 'Nome da farmácia de plantão.';
COMMENT ON COLUMN public.pharmacy_shifts.farmacia_endereco IS 'Endereço da farmácia.';
COMMENT ON COLUMN public.pharmacy_shifts.farmacia_telefone IS 'Telefone da farmácia.';
COMMENT ON COLUMN public.pharmacy_shifts.farmacia_whatsapp IS 'WhatsApp da farmácia.';
COMMENT ON COLUMN public.pharmacy_shifts.data_inicio IS 'Data de início do plantão.';
COMMENT ON COLUMN public.pharmacy_shifts.data_fim IS 'Data de fim do plantão.';
COMMENT ON COLUMN public.pharmacy_shifts.horario_abertura IS 'Horário de abertura durante o plantão.';
COMMENT ON COLUMN public.pharmacy_shifts.horario_fechamento IS 'Horário de fechamento durante o plantão.';
COMMENT ON COLUMN public.pharmacy_shifts.banner IS 'URL de banner/imagem promocional.';
COMMENT ON COLUMN public.pharmacy_shifts.active IS 'Se o plantão está ativo. Default: true.';
COMMENT ON COLUMN public.pharmacy_shifts.created_at IS 'Data de criação.';
COMMENT ON COLUMN public.pharmacy_shifts.updated_at IS 'Data da última atualização. Trigger automático.';

-- === contacts ===
COMMENT ON TABLE public.contacts IS 'Armazena telefones úteis da cidade. Utilizada na tela Essencial. Gerenciada pelo admin. Criada em 2025.';
COMMENT ON COLUMN public.contacts.id IS 'Identificador único do contato.';
COMMENT ON COLUMN public.contacts.nome IS 'Nome do serviço/contato (ex: SAMU, Bombeiros).';
COMMENT ON COLUMN public.contacts.telefone IS 'Número de telefone principal.';
COMMENT ON COLUMN public.contacts.whatsapp IS 'WhatsApp do contato, se disponível.';
COMMENT ON COLUMN public.contacts.descricao IS 'Descrição do serviço.';
COMMENT ON COLUMN public.contacts.icon_name IS 'Nome do ícone Lucide para exibição. Default: Phone.';
COMMENT ON COLUMN public.contacts.category_id IS 'ID da categoria. FK para contact_categories.';
COMMENT ON COLUMN public.contacts.ordem IS 'Ordem de exibição dentro da categoria.';
COMMENT ON COLUMN public.contacts.active IS 'Se o contato está ativo. Default: true.';
COMMENT ON COLUMN public.contacts.created_at IS 'Data de criação.';
COMMENT ON COLUMN public.contacts.updated_at IS 'Data da última atualização. Trigger automático.';

-- === contact_categories ===
COMMENT ON TABLE public.contact_categories IS 'Categorias para organizar os telefones úteis (Emergência, Saúde, etc). Criada em 2025.';
COMMENT ON COLUMN public.contact_categories.id IS 'Identificador único da categoria.';
COMMENT ON COLUMN public.contact_categories.titulo IS 'Título da categoria.';
COMMENT ON COLUMN public.contact_categories.icon_name IS 'Nome do ícone Lucide. Default: Phone.';
COMMENT ON COLUMN public.contact_categories.icon_color IS 'Classe Tailwind de cor do ícone.';
COMMENT ON COLUMN public.contact_categories.ordem IS 'Ordem de exibição.';
COMMENT ON COLUMN public.contact_categories.active IS 'Se a categoria está ativa. Default: true.';
COMMENT ON COLUMN public.contact_categories.created_at IS 'Data de criação.';
COMMENT ON COLUMN public.contact_categories.updated_at IS 'Data da última atualização. Trigger automático.';

-- === subscription_plans ===
COMMENT ON TABLE public.subscription_plans IS 'Armazena planos de assinatura para negócios. Utilizada na tela de pagamento de assinatura. Criada em 2025.';
COMMENT ON COLUMN public.subscription_plans.id IS 'Identificador único do plano.';
COMMENT ON COLUMN public.subscription_plans.name IS 'Nome do plano (Básico, Profissional, Premium).';
COMMENT ON COLUMN public.subscription_plans.slug IS 'Slug identificador do plano.';
COMMENT ON COLUMN public.subscription_plans.description IS 'Descrição do plano.';
COMMENT ON COLUMN public.subscription_plans.price IS 'Preço do plano em reais.';
COMMENT ON COLUMN public.subscription_plans.features IS 'Lista de funcionalidades inclusas. Array JSONB.';
COMMENT ON COLUMN public.subscription_plans.ordem IS 'Ordem de exibição.';
COMMENT ON COLUMN public.subscription_plans.active IS 'Se o plano está ativo. Default: true.';
COMMENT ON COLUMN public.subscription_plans.created_at IS 'Data de criação.';
COMMENT ON COLUMN public.subscription_plans.updated_at IS 'Data da última atualização. Trigger automático.';

-- === app_settings ===
COMMENT ON TABLE public.app_settings IS 'Configurações globais do aplicativo. Tabela singleton (1 registro). Gerenciada pelo admin. Criada em 2025.';
COMMENT ON COLUMN public.app_settings.id IS 'Identificador fixo. Sempre 1 (singleton).';
COMMENT ON COLUMN public.app_settings.maintenance_mode IS 'Se true, ativa modo manutenção para todos os usuários.';
COMMENT ON COLUMN public.app_settings.maintenance_title IS 'Título exibido na tela de manutenção.';
COMMENT ON COLUMN public.app_settings.maintenance_message IS 'Mensagem exibida na tela de manutenção.';
COMMENT ON COLUMN public.app_settings.maintenance_end_time IS 'Previsão de fim da manutenção.';
COMMENT ON COLUMN public.app_settings.allow_admin_access IS 'Se admins podem acessar durante manutenção.';
COMMENT ON COLUMN public.app_settings.free_listings_enabled IS 'Se anúncios do marketplace são gratuitos.';
COMMENT ON COLUMN public.app_settings.game_enabled IS 'Se o jogo Stick Hero está habilitado.';
COMMENT ON COLUMN public.app_settings.created_at IS 'Data de criação.';
COMMENT ON COLUMN public.app_settings.updated_at IS 'Data da última atualização. Trigger automático.';

-- === whatsapp_verification_codes ===
COMMENT ON TABLE public.whatsapp_verification_codes IS 'Armazena códigos de verificação enviados via WhatsApp. Acesso apenas via service_role. Criada em 2025.';
COMMENT ON COLUMN public.whatsapp_verification_codes.id IS 'Identificador único do código.';
COMMENT ON COLUMN public.whatsapp_verification_codes.phone IS 'Número de telefone que solicitou a verificação.';
COMMENT ON COLUMN public.whatsapp_verification_codes.code IS 'Código de verificação de 6 dígitos.';
COMMENT ON COLUMN public.whatsapp_verification_codes.verified IS 'Se o código foi verificado com sucesso.';
COMMENT ON COLUMN public.whatsapp_verification_codes.attempts IS 'Número de tentativas de verificação. Máximo: 5.';
COMMENT ON COLUMN public.whatsapp_verification_codes.created_at IS 'Data de criação do código.';
COMMENT ON COLUMN public.whatsapp_verification_codes.expires_at IS 'Data de expiração (5 minutos após criação).';