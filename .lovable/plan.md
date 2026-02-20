
# Edição de Perfil pelo Motorista

## Situação atual

O motorista hoje só consegue:
- Ligar/desligar disponibilidade (toggle no próprio perfil público)
- Nada mais — toda edição de dados, fotos e veículo é feita exclusivamente pelo admin em `/admin/drivers/edit/:id`

A permissão de "dono" já existe (`isOwner` em `DriverProfileHeader.tsx`): verifica se `user.id === driver.user_id` OU se o email do usuário coincide com `acesso_email` do motorista.

## Objetivo

Criar uma página `/driver/:driverId/edit` acessível apenas pelo motorista dono, com as mesmas capacidades do formulário admin mas sem campos sensíveis (placa, CNH). Adicionar um botão "Editar perfil" visível apenas para o dono na página pública do motorista.

## Arquivos que serão criados/alterados

| Arquivo | Ação |
|---|---|
| `src/pages/DriverEditProfile.tsx` | Nova página de edição |
| `src/components/drivers/profile/DriverProfileHeader.tsx` | Adicionar botão "Editar perfil" para o dono |
| `src/routes/index.tsx` | Registrar a nova rota protegida |

## Detalhes da nova página `/driver/:driverId/edit`

### Proteção de acesso
A página verifica se o usuário logado é dono do perfil (mesma lógica do `isOwner` já existente). Se não for, redireciona para `/driver/:id`.

### Campos disponíveis para o motorista editar

**Fotos (upload para bucket `driver-documents`):**
- Banner/Capa (`cover_image`) — preset `cover`
- Foto de perfil (`avatar_url`) — preset `avatar`
- Foto do veículo (`vehicle_photo`) — preset `post`

**Informações pessoais:**
- Nome (`name`)
- WhatsApp (`whatsapp`)
- Telefone (`phone`)
- Bio (`bio`)
- Bairro (`neighborhood`)
- Cidade (`city`)

**Informações do veículo:**
- Tipo (`vehicle_type`) — select: Carro / Moto / Caminhão / Van
- Marca (`vehicle_brand`)
- Modelo (`vehicle_model`)
- Cor (`vehicle_color`)
- Ano (`vehicle_year`)

**Campos que o motorista NÃO pode editar** (apenas admin): placa (`vehicle_plate`), CPF, CNH, email de acesso (`acesso_email`), expiração.

### UX da página
- Header com botão Voltar e título "Editar meu perfil"
- Preview visual do banner e avatar durante edição
- Botão "Salvar alterações" que faz UPDATE na tabela `drivers` via `.eq('id', driverId)` — a RLS `Users can update their own driver profile` já permite (`user_id = auth.uid()`)
- Toast de sucesso → navega de volta para `/driver/:driverId`

### Botão no perfil público
Em `DriverProfileHeader.tsx`, quando `isOwner === true`, adicionar após o toggle de disponibilidade um botão:
```
<Button variant="outline" size="sm" onClick={() => navigate(`/driver/${driver.id}/edit`)}>
  <Settings className="w-4 h-4 mr-2" /> Editar perfil
</Button>
```

### Rota registrada
```tsx
<Route path="/driver/:driverId/edit" element={
  <ProtectedRoute>
    <Suspense fallback={<LoadingScreen />}>
      <DriverEditProfile />
    </Suspense>
  </ProtectedRoute>
} />
```

## Fluxo completo

```text
Motorista acessa /driver/2
  → isOwner = true
  → Vê toggle de disponibilidade
  → Vê botão "Editar perfil"
  → Clica no botão
  → Vai para /driver/2/edit
    → Carrega dados atuais do banco
    → Edita fotos, bio, veículo
    → Clica "Salvar"
    → UPDATE na tabela drivers (RLS permite)
    → Toast "Perfil atualizado"
    → Volta para /driver/2 com dados atualizados
```

## Segurança

- A RLS `Users can update their own driver profile` já garante que só `user_id = auth.uid()` pode fazer UPDATE — sem necessidade de migração.
- Motoristas com `acesso_email` (sem `user_id` vinculado) podem ver o botão mas ao salvar o UPDATE falharia pela RLS. Para cobrir esse caso, a página verificará se o usuário tem `user_id` vinculado e, se não tiver, exibirá uma mensagem orientando a entrar em contato com o admin.
- Campos sensíveis (placa, CNH, email de acesso, expiração) não são expostos na interface do motorista.
