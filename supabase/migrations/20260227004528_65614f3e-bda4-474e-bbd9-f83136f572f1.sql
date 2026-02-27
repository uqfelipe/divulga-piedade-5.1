-- Migração 4a: Comentários em tabelas e colunas (profiles, user_roles, game_scores, notifications)

-- === TABELA: profiles ===
COMMENT ON TABLE public.profiles IS 'Armazena os dados do perfil de cada usuário cadastrado. Utilizada nas telas de perfil, configurações, listagem de usuários e dashboard admin. Relacionada com auth.users (1:1 por id). Criada em 2025.';

COMMENT ON COLUMN public.profiles.id IS 'Identificador único do usuário. Mesmo UUID de auth.users.';
COMMENT ON COLUMN public.profiles.name IS 'Nome completo do usuário. Preenchido no cadastro, editável no perfil.';
COMMENT ON COLUMN public.profiles.email IS 'Email do usuário. Obtido do auth.users no cadastro.';
COMMENT ON COLUMN public.profiles.username IS 'Nome de usuário único. Usado em URLs de perfil público (/u/username).';
COMMENT ON COLUMN public.profiles.avatar_url IS 'URL da foto de perfil do usuário. Armazenada no bucket avatars.';
COMMENT ON COLUMN public.profiles.cover_url IS 'URL da imagem de capa do perfil. Armazenada no bucket profile-covers.';
COMMENT ON COLUMN public.profiles.bio IS 'Biografia ou descrição pessoal do usuário. Exibida no perfil público.';
COMMENT ON COLUMN public.profiles.cpf IS 'CPF do usuário. Dado sensível, acessível apenas pelo próprio usuário e admins.';
COMMENT ON COLUMN public.profiles.whatsapp IS 'Número de WhatsApp do usuário. Formato: (XX) XXXXX-XXXX.';
COMMENT ON COLUMN public.profiles.chave_pix IS 'Chave Pix do usuário. Usada para recebimento em vendas do marketplace.';
COMMENT ON COLUMN public.profiles.birthday IS 'Data de nascimento do usuário. Formato texto.';
COMMENT ON COLUMN public.profiles.gender IS 'Gênero do usuário. Valores: masculino, feminino, outro, prefiro_nao_dizer.';
COMMENT ON COLUMN public.profiles.religion IS 'Religião do usuário. Campo opcional do perfil.';
COMMENT ON COLUMN public.profiles.relationship_status IS 'Estado civil do usuário. Valores: solteiro, namorando, casado, etc.';
COMMENT ON COLUMN public.profiles.instagram IS 'Nome de usuário do Instagram. Exibido no perfil público.';
COMMENT ON COLUMN public.profiles.street IS 'Rua do endereço do usuário. Dado sensível.';
COMMENT ON COLUMN public.profiles.number IS 'Número do endereço do usuário. Dado sensível.';
COMMENT ON COLUMN public.profiles.neighborhood IS 'Bairro do usuário. Exibido no perfil público via view.';
COMMENT ON COLUMN public.profiles.city IS 'Cidades do usuário. Array JSONB de nomes de cidades.';
COMMENT ON COLUMN public.profiles.funcao_user IS 'Função especial do usuário. Valor atual: jornalista. Permite criar notícias.';
COMMENT ON COLUMN public.profiles.ip_rede IS 'Último IP registrado do usuário. Usado para auditoria.';
COMMENT ON COLUMN public.profiles.is_banned IS 'Indica se o usuário está banido. Default: false.';
COMMENT ON COLUMN public.profiles.ban_reason IS 'Motivo do banimento, preenchido pelo admin.';
COMMENT ON COLUMN public.profiles.ban_image_url IS 'URL de imagem de evidência do banimento.';
COMMENT ON COLUMN public.profiles.banned_at IS 'Data e hora em que o banimento foi aplicado.';
COMMENT ON COLUMN public.profiles.is_hidden IS 'Se true, oculta o perfil da listagem pública. Default: false.';
COMMENT ON COLUMN public.profiles.is_verified IS 'Selo de verificado. Ativado via pagamento, expira em verified_expires_at.';
COMMENT ON COLUMN public.profiles.verified_at IS 'Data em que o selo verificado foi ativado.';
COMMENT ON COLUMN public.profiles.verified_expires_at IS 'Data de expiração do selo verificado.';
COMMENT ON COLUMN public.profiles.sign_up_method IS 'Método de cadastro. Valores: email, google, apple, whatsapp.';
COMMENT ON COLUMN public.profiles.linked_providers IS 'Array JSONB dos provedores de login vinculados (google, apple, etc).';
COMMENT ON COLUMN public.profiles.name_changed IS 'Se true, o usuário já alterou o nome uma vez.';
COMMENT ON COLUMN public.profiles.theme_preference IS 'Preferência de tema. Valores: light, dark, system.';
COMMENT ON COLUMN public.profiles.created_at IS 'Data de criação do perfil.';
COMMENT ON COLUMN public.profiles.updated_at IS 'Data da última atualização do perfil. Atualizado automaticamente via trigger.';

-- === TABELA: user_roles ===
COMMENT ON TABLE public.user_roles IS 'Armazena os papéis (roles) de cada usuário. Utilizada em todas as políticas RLS para controle de acesso. Relacionada com auth.users. Criada em 2025.';

COMMENT ON COLUMN public.user_roles.id IS 'Identificador único do registro de role.';
COMMENT ON COLUMN public.user_roles.user_id IS 'UUID do usuário. Referência a auth.users.';
COMMENT ON COLUMN public.user_roles.role IS 'Papel do usuário. Enum: admin, moderator, user.';
COMMENT ON COLUMN public.user_roles.created_at IS 'Data de atribuição da role.';

-- === TABELA: game_scores ===
COMMENT ON TABLE public.game_scores IS 'Armazena pontuações do jogo Stick Hero. Utilizada na tela de ranking e perfil de jogadores. Relacionada com profiles (user_id). Criada em 2025.';

COMMENT ON COLUMN public.game_scores.id IS 'Identificador único do score.';
COMMENT ON COLUMN public.game_scores.user_id IS 'UUID do jogador. Referência a auth.users.';
COMMENT ON COLUMN public.game_scores.coins IS 'Total de moedas acumuladas pelo jogador.';
COMMENT ON COLUMN public.game_scores.level IS 'Nível atual do jogador. Valores: Novato, Intermediário, Avançado, Mestre.';
COMMENT ON COLUMN public.game_scores.oculta_game IS 'Se true, oculta o jogador do ranking público.';
COMMENT ON COLUMN public.game_scores.created_at IS 'Data de criação do registro de score.';
COMMENT ON COLUMN public.game_scores.updated_at IS 'Data da última atualização do score. Trigger automático.';

-- === TABELA: notifications ===
COMMENT ON TABLE public.notifications IS 'Armazena notificações do sistema para cada usuário. Utilizada na tela de notificações e no badge do menu. Criada em 2025.';

COMMENT ON COLUMN public.notifications.id IS 'Identificador único da notificação.';
COMMENT ON COLUMN public.notifications.user_id IS 'UUID do destinatário. UUID zero (00000000...) para notificações globais.';
COMMENT ON COLUMN public.notifications.title IS 'Título da notificação.';
COMMENT ON COLUMN public.notifications.message IS 'Corpo da mensagem da notificação.';
COMMENT ON COLUMN public.notifications.type IS 'Tipo da notificação. Valores: info, warning, success, error.';
COMMENT ON COLUMN public.notifications.read IS 'Se true, a notificação foi lida. Default: false.';
COMMENT ON COLUMN public.notifications.action_url IS 'URL para redirecionamento ao clicar na notificação.';
COMMENT ON COLUMN public.notifications.related_type IS 'Tipo do item relacionado (sell_item, business, driver, etc).';
COMMENT ON COLUMN public.notifications.related_id IS 'UUID do item relacionado à notificação.';
COMMENT ON COLUMN public.notifications.can_delete IS 'Se false, o usuário não pode excluir esta notificação. Default: true.';
COMMENT ON COLUMN public.notifications.todos IS 'Se true, notificação visível para todos os usuários. Default: null.';
COMMENT ON COLUMN public.notifications.created_at IS 'Data de criação da notificação.';