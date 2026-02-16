
# Adicionar Horario de Funcionamento e Avaliacoes no /gerenciar-loja

## Resumo
Adicionar duas novas funcionalidades na pagina de gerenciamento da loja:
1. Editor de horarios de funcionamento na aba "Info"
2. Nova aba "Avaliacoes" para o dono responder avaliacoes dos clientes

## Alteracoes

### 1. Modificar `src/components/manage-store/ManageStoreInfo.tsx`
- Adicionar secao "Horario de Funcionamento" no formulario, abaixo do endereco
- Exibir os 7 dias da semana (Segunda a Domingo) com campos de horario de abertura e fechamento
- Cada dia tera um Switch para marcar como "Fechado"
- Quando fechado, os campos de horario ficam desabilitados
- O formato sera `{ segunda: { open: "08:00", close: "18:00" }, terca: { ... }, ... }` (mesmo formato ja usado no `InfoSection.tsx`)
- Incluir `opening_hours` no estado do formulario e no `onSave`

### 2. Modificar `src/pages/ManageStore.tsx`
- Adicionar nova aba "Avaliacoes" (4a aba) com icone de estrela
- Ajustar o grid das abas de `grid-cols-3` para `grid-cols-4`
- A aba de avaliacoes renderiza um novo componente `ManageStoreRatings`
- Passar `business` e `fetchBusiness` (para refresh apos responder) como props
- Adicionar `ratings` ao tipo `StoreBusiness` no hook

### 3. Criar `src/components/manage-store/ManageStoreRatings.tsx`
Novo componente que:
- Mostra resumo das avaliacoes (media, total, contagem por estrela)
- Lista todas as avaliacoes dos clientes em cards
- Para avaliacoes sem resposta, mostra botao "Responder" que abre o `BusinessResponseForm` existente
- Para avaliacoes ja respondidas, mostra a resposta do estabelecimento
- Reutiliza `submitBusinessResponse` de `src/utils/businessResponseActions.ts`
- Inclui filtros rapidos: Todas, Pendentes, Respondidas (mesmo padrao do `RatingsSection`)

### 4. Modificar `src/hooks/useManageStore.ts`
- Adicionar `ratings` ao tipo `StoreBusiness`

## Detalhes tecnicos

**Horarios de funcionamento:**
- Dias da semana: segunda, terca, quarta, quinta, sexta, sabado, domingo
- Formato de cada dia: `{ open: "08:00", close: "18:00" }` ou `{ open: "", close: "", closed: true }`
- Inputs do tipo `time` para selecao de horario
- Salva no campo JSONB `opening_hours` via `updateStoreInfo`

**Avaliacoes:**
- Leitura direta do campo JSONB `ratings` da `business_profiles` (ja vem no `select *`)
- Resposta via RPC `respond_to_business_review` (ja existe)
- Verificacao de permissao via `can_edit_business` (ja existe)
- Apos responder, chama `fetchBusiness` para atualizar os dados
