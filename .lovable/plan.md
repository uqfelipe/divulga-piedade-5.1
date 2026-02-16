
# Permitir usuario criar sua propria loja

## Resumo
Quando o usuario acessa `/gerenciar-loja` e nao possui loja cadastrada, em vez de apenas mostrar uma mensagem pedindo para contatar o suporte, exibir um formulario para ele criar sua propria loja diretamente.

## Alteracoes

### 1. Criar `src/components/manage-store/CreateStoreForm.tsx`
Formulario de criacao de loja com os campos essenciais:
- Nome da loja (obrigatorio)
- Categoria (obrigatorio)
- Descricao
- Telefone / WhatsApp
- Endereco (rua, numero, bairro, cidade, estado, CEP)
- Opcoes: delivery, retirada, aceita cartao, aceita PIX

O formulario reutiliza os mesmos componentes (Input, Label, Textarea, Switch, Card, Button) ja usados no `ManageStoreInfo`. Ao submeter, chama a funcao `createBusiness` do hook.

### 2. Modificar `src/hooks/useManageStore.ts`
Adicionar funcao `createBusiness`:
- Recebe os dados basicos da loja
- Faz `insert` na tabela `business_profiles` com `user_id = auth.uid()`
- Define `acesso_email` com o email do usuario logado
- Apos criar, chama `fetchBusiness` para carregar a loja recem-criada
- Retorna sucesso/erro

A RLS ja permite insert com `auth.uid() = user_id`, entao nao precisa de alteracao no banco.

### 3. Modificar `src/pages/ManageStore.tsx`
- No bloco `if (!business)`, em vez de mostrar apenas a mensagem estatica, renderizar o `CreateStoreForm`
- Passar `createBusiness` e `saving` como props
- Apos criacao bem-sucedida, o componente automaticamente carrega o dashboard da loja

## Detalhes tecnicos

- O `business_id` e auto-incrementado (serial), nao precisa ser informado
- Campos como `products`, `ratings`, `payment_history` ja tem defaults no banco (`[]`, `{"count":0,...}`, etc.)
- O `slug` sera gerado a partir do nome (lowercase, hifenizado) para evitar duplicatas
- A loja sera criada com `is_open = true` por padrao
- Nao precisa de migracao SQL pois a tabela e RLS ja suportam o fluxo
