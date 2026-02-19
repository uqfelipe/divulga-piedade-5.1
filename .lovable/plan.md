

# Substituir Modal por Pagina para Adicionar/Editar Motorista

Criar uma pagina dedicada `/admin/drivers/new` e `/admin/drivers/edit/:id` no lugar do Dialog atual para adicionar e editar motoristas.

## Alteracoes

### 1. Criar `src/pages/AdminDriverForm.tsx`
- Pagina completa com o mesmo formulario que existe no Dialog atual do `AdminDrivers.tsx`
- Header com titulo "Adicionar Motorista" ou "Editar Motorista" e botao de voltar para `/admin`
- Todos os campos: nome, WhatsApp, telefone, tipo de veiculo, marca, modelo, cor, placa, ano, avatar URL, bio, rua, bairro, cidade, data de expiracao, disponibilidade
- Ao salvar, redireciona de volta para `/admin` na aba de motoristas
- Ao clicar em voltar, retorna para `/admin`

### 2. Modificar `src/components/admin/AdminDrivers.tsx`
- Remover o Dialog e todo o estado relacionado (dialogOpen, form, editing, saving)
- Botao "Adicionar" agora navega para `/admin/drivers/new`
- Botao de editar navega para `/admin/drivers/edit/:id`
- Manter a tabela e funcionalidade de busca/excluir como esta

### 3. Modificar `src/routes/index.tsx`
- Adicionar rotas `/admin/drivers/new` e `/admin/drivers/edit/:id` apontando para `AdminDriverForm`

## Detalhes Tecnicos

- A pagina usara `useNavigate` e `useParams` do react-router-dom
- Em modo edicao, carrega os dados do motorista via Supabase pelo ID da URL
- Protecao de acesso com `useUserRole` (mesmo padrao da pagina Admin)
- Layout limpo e responsivo, sem modal, ocupando a tela toda

