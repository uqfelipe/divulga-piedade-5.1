
# Toggle de Disponibilidade para o Motorista

## Resumo
Adicionar um interruptor (Switch) no perfil do motorista que so aparece quando o usuario logado e o dono do perfil (mesmo `user_id`). O motorista pode alternar entre disponivel e indisponivel diretamente do seu perfil.

## Mudancas

### 1. `src/components/drivers/profile/DriverProfileHeader.tsx`
- Importar `useAuth` do contexto de autenticacao
- Importar o componente `Switch` e `Label`
- Comparar `user.id` com `driver.user_id` para verificar se e o dono
- Se for o dono, exibir um Switch abaixo dos botoes de contato (ou acima) com o texto "Disponivel" / "Indisponivel"
- Ao alternar o Switch, fazer um `UPDATE` na tabela `drivers` setando `available = true/false`
- Aceitar `onRefresh` como prop para atualizar os dados apos a mudanca
- Receber `onRefresh` do componente pai `DriverProfile.tsx`

### 2. `src/pages/DriverProfile.tsx`
- Passar `onRefresh={refresh}` para `DriverProfileHeader`

## Detalhes Tecnicos

- A RLS ja permite que o dono (`auth.uid() = user_id`) faca UPDATE na tabela `drivers`
- O update sera feito diretamente via Supabase client: `supabase.from('drivers').update({ available: !currentValue }).eq('user_id', user.id)`
- Nenhuma migracao de banco necessaria, a coluna `available` e as policies ja existem
- Apos o toggle, chamar `refresh()` para atualizar o estado local e a interface
