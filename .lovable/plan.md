
# Criar loja em modo expirado

## Resumo
Ao criar uma nova loja, definir o campo `data_expirar` com uma data no passado (ontem) para que a loja ja nasca expirada e o usuario seja direcionado a fazer o pagamento antes de ficar visivel.

## Alteracoes

### 1. Modificar `src/hooks/useManageStore.ts`
Na funcao `createBusiness`, adicionar `data_expirar` com a data de ontem no insert:

```typescript
const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);

const { error } = await supabase
  .from('business_profiles')
  .insert({
    ...data,
    user_id: user.id,
    acesso_email: user.email || null,
    slug,
    is_open: true,
    data_expirar: yesterday.toISOString(),
  } as any);
```

Isso faz com que ao criar a loja, o alerta de "Sua loja esta expirada" ja apareca automaticamente no dashboard com o botao "Renovar por R$ 60,00/mes", direcionando o usuario para o fluxo de pagamento existente.

Nenhuma outra alteracao e necessaria pois o `ManageStore.tsx` ja verifica `data_expirar` e exibe o alerta de renovacao quando a loja esta expirada.
