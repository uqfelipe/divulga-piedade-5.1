
# Restrição dos campos editáveis pelo motorista

## Objetivo

Limitar o formulário de edição (`/driver/:id/edit`) apenas aos campos que o motorista tem permissão de alterar:

- Nome
- Bio
- WhatsApp
- Telefone
- Banner / Capa (foto)
- Foto de Perfil (avatar)
- Foto do Veículo

## Campos a serem removidos do formulário

Os seguintes campos serão **removidos da interface de edição** (continuam existindo no banco, apenas o admin pode alterar via painel):

- Bairro
- Cidade
- Tipo de Veículo
- Marca do Veículo
- Modelo do Veículo
- Cor do Veículo
- Ano do Veículo
- Placa do Veículo

## Mudanças técnicas

### `src/pages/DriverEditProfile.tsx`

1. **Interface `DriverForm`**: remover os campos `vehicle_type`, `vehicle_brand`, `vehicle_model`, `vehicle_color`, `vehicle_year`, `vehicle_plate`, `neighborhood` e `city` da interface.

2. **Estado inicial (`useState`)**: remover os valores iniciais dos campos excluídos.

3. **Carregamento dos dados (`fetchDriver`)**: remover o mapeamento dos campos excluídos ao preencher o formulário.

4. **Função `handleSave`**: remover os campos excluídos do payload enviado ao Supabase (para não sobrescrever dados que o admin cadastrou).

5. **UI — seção "Informações Pessoais"**: remover os inputs de bairro e cidade.

6. **UI — seção "Informações do Veículo"**: remover inteiramente a seção com os inputs de tipo, marca, modelo, cor, ano e placa.

7. **Preview Drawer**: remover a exibição de bairro/cidade e dados de veículo (ou simplificar para mostrar apenas o que foi editado).

8. **Imports**: remover ícones e componentes que não serão mais utilizados (`Select`, `MapPin`, `Bike`, `Truck`, `Bus`, `Badge`, `Card`, etc.) para manter o código limpo.

## Resultado esperado

O formulário ficará mais simples e focado, exibindo apenas:

```
[ Banner / Capa ]
[ Foto de Perfil ]     [ Foto do Veículo ]
[ Nome * ]
[ WhatsApp ]  [ Telefone ]
[ Bio ]
[ Salvar Alterações ]
```

Nenhuma alteração de banco de dados é necessária — apenas a interface é restringida.
