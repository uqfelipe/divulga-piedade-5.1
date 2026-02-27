-- Migração 4b: Comentários em tabelas e colunas (business_profiles, drivers, advertisements)

-- === TABELA: business_profiles ===
COMMENT ON TABLE public.business_profiles IS 'Armazena perfis de negócios/empresas cadastrados na plataforma. Utilizada nas telas de negócios, loja virtual e painel de gestão. Relacionada com profiles (user_id). Criada em 2025.';

COMMENT ON COLUMN public.business_profiles.business_id IS 'Identificador único do negócio. Auto-incremento.';
COMMENT ON COLUMN public.business_profiles.user_id IS 'UUID do proprietário do negócio. Referência a auth.users.';
COMMENT ON COLUMN public.business_profiles.name IS 'Nome do negócio. Exibido em listagens e perfil.';
COMMENT ON COLUMN public.business_profiles.slug IS 'Slug único para URL amigável (/loja/slug). Gerado automaticamente por trigger.';
COMMENT ON COLUMN public.business_profiles.category IS 'Categoria do negócio (restaurante, loja, serviço, etc).';
COMMENT ON COLUMN public.business_profiles.description IS 'Descrição detalhada do negócio.';
COMMENT ON COLUMN public.business_profiles.avatar_url IS 'URL do logo/avatar do negócio. Bucket: business-images.';
COMMENT ON COLUMN public.business_profiles.cover_image IS 'URL da imagem de capa do negócio. Bucket: business-images.';
COMMENT ON COLUMN public.business_profiles.phone IS 'Telefone do negócio.';
COMMENT ON COLUMN public.business_profiles.whatsapp IS 'WhatsApp do negócio para contato direto.';
COMMENT ON COLUMN public.business_profiles.email IS 'Email público do negócio.';
COMMENT ON COLUMN public.business_profiles.acesso_email IS 'Email de acesso compartilhado. Permite que outro usuário gerencie o negócio.';
COMMENT ON COLUMN public.business_profiles.instagram IS 'Perfil do Instagram do negócio.';
COMMENT ON COLUMN public.business_profiles.facebook IS 'Página do Facebook do negócio.';
COMMENT ON COLUMN public.business_profiles.website IS 'Site do negócio.';
COMMENT ON COLUMN public.business_profiles.address_street IS 'Rua do endereço do negócio.';
COMMENT ON COLUMN public.business_profiles.address_number IS 'Número do endereço do negócio.';
COMMENT ON COLUMN public.business_profiles.address_neighborhood IS 'Bairro do negócio.';
COMMENT ON COLUMN public.business_profiles.address_city IS 'Cidade do negócio.';
COMMENT ON COLUMN public.business_profiles.address_state IS 'Estado (UF) do negócio.';
COMMENT ON COLUMN public.business_profiles.address_zip IS 'CEP do negócio.';
COMMENT ON COLUMN public.business_profiles.city IS 'Cidades de atuação do negócio. Array JSONB.';
COMMENT ON COLUMN public.business_profiles.opening_hours IS 'Horário de funcionamento. JSONB com chaves por dia da semana.';
COMMENT ON COLUMN public.business_profiles.is_open IS 'Se o negócio está aberto no momento. Default: true.';
COMMENT ON COLUMN public.business_profiles.delivery IS 'Se oferece delivery. Default: false.';
COMMENT ON COLUMN public.business_profiles.takeout IS 'Se oferece retirada no local. Default: false.';
COMMENT ON COLUMN public.business_profiles.accepts_pix IS 'Se aceita pagamento via Pix. Default: true.';
COMMENT ON COLUMN public.business_profiles.accepts_card IS 'Se aceita cartão de crédito/débito. Default: true.';
COMMENT ON COLUMN public.business_profiles.products IS 'Catálogo de produtos. Array JSONB com objetos {id, name, price, image, description, category}.';
COMMENT ON COLUMN public.business_profiles.fotos IS 'Galeria de fotos do negócio. Array JSONB de URLs.';
COMMENT ON COLUMN public.business_profiles.ratings IS 'Avaliações do negócio. JSONB com {average, count, reviews[]}.';
COMMENT ON COLUMN public.business_profiles.analytics IS 'Dados de analytics do negócio. JSONB com métricas de acesso.';
COMMENT ON COLUMN public.business_profiles.payment_history IS 'Histórico de pagamentos de assinatura. JSONB com {payments[], total_spent}.';
COMMENT ON COLUMN public.business_profiles.plano_contratado IS 'Nome do plano de assinatura atual.';
COMMENT ON COLUMN public.business_profiles.valor_assinatura IS 'Valor da assinatura atual.';
COMMENT ON COLUMN public.business_profiles.data_expirar IS 'Data de expiração da assinatura ativa.';
COMMENT ON COLUMN public.business_profiles.aprovado IS 'Se o negócio foi aprovado pelo admin para exibição. Default: false.';
COMMENT ON COLUMN public.business_profiles.oculto IS 'Se o negócio está oculto da listagem pública.';
COMMENT ON COLUMN public.business_profiles.created_at IS 'Data de criação do negócio.';
COMMENT ON COLUMN public.business_profiles.updated_at IS 'Data da última atualização. Trigger automático.';

-- === TABELA: drivers ===
COMMENT ON TABLE public.drivers IS 'Armazena perfis de motoristas/motoboys cadastrados. Utilizada nas telas de motoristas, perfil e painel admin. Relacionada com profiles (user_id). Criada em 2025.';

COMMENT ON COLUMN public.drivers.id IS 'Identificador único do motorista. Inserido manualmente pelo admin.';
COMMENT ON COLUMN public.drivers.user_id IS 'UUID do usuário vinculado ao perfil de motorista.';
COMMENT ON COLUMN public.drivers.name IS 'Nome do motorista.';
COMMENT ON COLUMN public.drivers.avatar_url IS 'URL da foto do motorista.';
COMMENT ON COLUMN public.drivers.cover_image IS 'URL da imagem de capa do motorista.';
COMMENT ON COLUMN public.drivers.bio IS 'Biografia ou descrição do motorista.';
COMMENT ON COLUMN public.drivers.whatsapp IS 'WhatsApp do motorista para contato.';
COMMENT ON COLUMN public.drivers.phone IS 'Telefone do motorista.';
COMMENT ON COLUMN public.drivers.cpf IS 'CPF do motorista. Dado sensível, acesso restrito.';
COMMENT ON COLUMN public.drivers.cnh_photo IS 'URL da foto da CNH. Bucket: driver-documents.';
COMMENT ON COLUMN public.drivers.acesso_email IS 'Email de acesso compartilhado para gerenciar o perfil.';
COMMENT ON COLUMN public.drivers.vehicle_type IS 'Tipo de veículo. Valores: car, motorcycle.';
COMMENT ON COLUMN public.drivers.vehicle_brand IS 'Marca do veículo.';
COMMENT ON COLUMN public.drivers.vehicle_model IS 'Modelo do veículo.';
COMMENT ON COLUMN public.drivers.vehicle_year IS 'Ano do veículo.';
COMMENT ON COLUMN public.drivers.vehicle_color IS 'Cor do veículo.';
COMMENT ON COLUMN public.drivers.vehicle_plate IS 'Placa do veículo.';
COMMENT ON COLUMN public.drivers.vehicle_photo IS 'URL da foto do veículo.';
COMMENT ON COLUMN public.drivers.available IS 'Se o motorista está disponível. Default: true.';
COMMENT ON COLUMN public.drivers.rating IS 'Nota média do motorista (1-5). Default: 5.0.';
COMMENT ON COLUMN public.drivers.ratings IS 'Avaliações detalhadas. JSONB com {average, count, reviews[]}.';
COMMENT ON COLUMN public.drivers.total_deliveries IS 'Total de entregas realizadas.';
COMMENT ON COLUMN public.drivers.working_hours IS 'Horário de trabalho. JSONB por dia da semana.';
COMMENT ON COLUMN public.drivers.city IS 'Cidades de atuação. JSONB array.';
COMMENT ON COLUMN public.drivers.street IS 'Rua do endereço. Dado sensível.';
COMMENT ON COLUMN public.drivers.number IS 'Número do endereço. Dado sensível.';
COMMENT ON COLUMN public.drivers.neighborhood IS 'Bairro do motorista.';
COMMENT ON COLUMN public.drivers.expirado IS 'Campo para controle de expiração do cadastro. Atualmente não utilizado.';
COMMENT ON COLUMN public.drivers.created_at IS 'Data de criação do perfil de motorista.';
COMMENT ON COLUMN public.drivers.updated_at IS 'Data da última atualização. Trigger automático.';

-- === TABELA: advertisements ===
COMMENT ON TABLE public.advertisements IS 'Armazena anúncios publicitários. Exibidos aleatoriamente na homepage e outras telas. Relacionada com profiles (user_id). Criada em 2025.';

COMMENT ON COLUMN public.advertisements.id IS 'Identificador único do anúncio. Auto-incremento.';
COMMENT ON COLUMN public.advertisements.user_id IS 'UUID do anunciante. Referência a auth.users.';
COMMENT ON COLUMN public.advertisements.title IS 'Título do anúncio.';
COMMENT ON COLUMN public.advertisements.image_url IS 'URL da imagem do anúncio. Bucket: advertisement-images.';
COMMENT ON COLUMN public.advertisements.link_url IS 'URL de destino ao clicar no anúncio (link externo).';
COMMENT ON COLUMN public.advertisements.redirect_url IS 'URL interna de redirecionamento.';
COMMENT ON COLUMN public.advertisements.active IS 'Se o anúncio está ativo. Default: true.';
COMMENT ON COLUMN public.advertisements.views IS 'Contador de visualizações. Incrementado via RPC.';
COMMENT ON COLUMN public.advertisements.clicks IS 'Contador de cliques. Incrementado via RPC.';
COMMENT ON COLUMN public.advertisements.weight IS 'Peso para priorização na exibição aleatória. Default: 1.';
COMMENT ON COLUMN public.advertisements.expires_at IS 'Data de expiração do anúncio.';
COMMENT ON COLUMN public.advertisements.deleted_at IS 'Data de soft-delete do anúncio.';
COMMENT ON COLUMN public.advertisements.created_at IS 'Data de criação do anúncio.';
COMMENT ON COLUMN public.advertisements.updated_at IS 'Data da última atualização. Trigger automático.';