
# Problema: `vehicle_plate` não está na view `drivers_public`

## Diagnóstico

O campo `vehicle_plate` existe na tabela `drivers` e já tem valor para o motorista 2 (`ABC-1D23`), mas a view `drivers_public` não expõe essa coluna. Por isso, quando o hook `useDriverData.ts` tenta ler `(data as any).vehicle_plate`, o valor retorna `undefined` e o campo não é exibido.

Colunas atuais na `drivers_public`:
- id, name, phone, whatsapp, bio, avatar_url, vehicle_type, vehicle_brand, vehicle_model, vehicle_year, vehicle_color, vehicle_photo, cover_image, rating, total_deliveries, available, working_hours, neighborhood, city, user_id, created_at, ratings

**`vehicle_plate` está ausente.**

## Solução

Criar uma migration SQL que recria a view `drivers_public` incluindo o campo `vehicle_plate`.

```sql
CREATE OR REPLACE VIEW public.drivers_public AS
SELECT
  id, name, phone, whatsapp, bio, avatar_url,
  vehicle_type, vehicle_brand, vehicle_model, vehicle_year,
  vehicle_color, vehicle_photo, vehicle_plate,  -- adicionado
  cover_image, rating, total_deliveries, available,
  working_hours, neighborhood, city, user_id,
  created_at, ratings
FROM public.drivers;
```

## Arquivo alterado

Apenas uma nova migration SQL. Nenhum arquivo de código precisa mudar (o `useDriverData.ts` e `DriverVehicleInfo.tsx` já estão preparados para exibir o campo).

## Fluxo após a correção

```text
Acessa /driver/2
  → Query em drivers_public agora inclui vehicle_plate
  → useDriverData mapeia vehicle_plate: data.vehicle_plate → "ABC-1D23"
  → DriverVehicleInfo renderiza o campo "Placa" com valor "ABC-1D23"
  → Exibido com fonte mono e tracking-wider para legibilidade
```
