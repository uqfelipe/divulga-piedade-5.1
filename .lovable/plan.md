

# Painel de Administrador

Criar uma pagina de administracao completa em `/admin` com acesso restrito a usuarios com role `admin`. O painel centralizara todas as funcionalidades de gerenciamento do aplicativo.

## Funcionalidades do Painel

O painel tera as seguintes secoes organizadas em abas:

1. **Dashboard** - Visao geral com estatisticas (total de usuarios, anuncios, motoristas, noticias, comercios)
2. **Usuarios** - Listar, buscar, banir/desbanir, verificar, alterar funcao (jornalista), ver perfil
3. **Motoristas** - Adicionar, editar, remover motoristas (CRUD completo)
4. **Anuncios (Sell Items)** - Gerenciar anuncios: ocultar, excluir, marcar como vendido
5. **Noticias** - Gerenciar noticias: criar, editar, excluir
6. **Comercios** - Gerenciar perfis comerciais: visualizar, ocultar/mostrar, acessar pagamentos
7. **Configuracoes** - Modo manutencao, habilitar/desabilitar jogo, mensagem de manutencao

## Detalhes Tecnicos

### Arquivos a criar

- `src/pages/Admin.tsx` - Pagina principal do painel admin com abas (Tabs)
- `src/components/admin/AdminDashboard.tsx` - Aba de estatisticas gerais
- `src/components/admin/AdminUsers.tsx` - Gerenciamento de usuarios
- `src/components/admin/AdminDrivers.tsx` - CRUD de motoristas
- `src/components/admin/AdminSellItems.tsx` - Gerenciamento de anuncios
- `src/components/admin/AdminNews.tsx` - Gerenciamento de noticias
- `src/components/admin/AdminBusinesses.tsx` - Gerenciamento de comercios
- `src/components/admin/AdminSettings.tsx` - Configuracoes do app

### Arquivos a modificar

- `src/routes/index.tsx` - Adicionar rota `/admin` protegida
- `src/components/Header.tsx` - Adicionar link "Admin" no dropdown do avatar (visivel apenas para admins)

### Protecao de acesso

- A pagina verificara o role do usuario usando o hook `useUserRole` existente
- Se o usuario nao for admin, sera redirecionado para a pagina inicial
- Enquanto carrega o role, exibe tela de loading

### Estrutura da pagina

- Header com titulo "Painel Admin" e botao de voltar
- Componente `Tabs` do shadcn para navegar entre secoes
- Cada aba carrega dados do Supabase em tempo real
- Busca e filtros em cada secao
- Acoes inline (botoes de editar, excluir, banir etc.)

### Secao Motoristas (CRUD)

- Formulario com campos: nome, WhatsApp, telefone, tipo de veiculo (carro/moto), marca, modelo, cor, placa, ano, foto do avatar, bio, endereco, disponibilidade, data de expiracao
- Tabela listando todos os motoristas com acoes de editar/excluir
- Dialog para adicionar/editar motorista

### Secao Configuracoes

- Toggle para modo manutencao (atualiza `app_settings`)
- Campo para mensagem e titulo de manutencao
- Toggle para habilitar/desabilitar jogo
- Campo para data/hora de fim da manutencao

