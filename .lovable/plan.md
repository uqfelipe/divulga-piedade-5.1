
# Atualizar Perfil do Motorista com Novos Campos

## Resumo
Atualizar a pagina de perfil do motorista para exibir o banner (cover_image), traduzir os tipos de veiculo (truck/van), e adicionar informacoes extras como bio, localizacao e disponibilidade. Tambem atualizar a view `drivers_public` para incluir `cover_image`.

## Alteracoes

### 1. Migracao: Atualizar view `drivers_public`
- Recriar a view `drivers_public` incluindo a coluna `cover_image` que foi adicionada recentemente na tabela `drivers`.

### 2. Atualizar `src/hooks/useDriverData.ts`
- Adicionar `cover_image` na interface `DriverData`
- Mapear `cover_image` ao construir o objeto `driverData` a partir da query

### 3. Atualizar `src/components/drivers/profile/DriverProfileHeader.tsx`
- Usar `cover_image` como background do header (banner) ao inves de `vehicle_photo`
- Se nao houver `cover_image`, usar um gradiente padrao
- Manter o layout similar ao perfil de usuario (com banner largo no topo)

### 4. Atualizar `src/components/drivers/profile/DriverVehicleInfo.tsx`
- Traduzir os tipos de veiculo: `car` -> `Carro`, `motorcycle` -> `Moto`, `truck` -> `Caminhao`, `van` -> `Van`
- Adicionar secao de bio do motorista
- Adicionar localizacao (bairro/cidade)
- Adicionar badge de disponibilidade (disponivel/indisponivel)
- Adicionar total de entregas se disponivel

### 5. Atualizar `src/components/DriverCard.tsx`
- Adicionar icones para os novos tipos `truck` e `van` (usando Truck do lucide-react)

### Detalhes tecnicos
- A view `drivers_public` sera recriada com `CREATE OR REPLACE VIEW` incluindo `cover_image`
- O tipo de veiculo sera traduzido com um mapa simples no componente
- O banner usara o mesmo padrao visual do perfil de usuario (`ProfileCover`)
