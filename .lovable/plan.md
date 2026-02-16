

# Loja oculta ao criar e toggle de visibilidade

## Resumo
Ao criar uma nova loja, ela sera criada com `oculto = true` (invisivel no app). O usuario podera ativar a visibilidade da loja atraves de um switch "Loja visivel no app" na aba Info do gerenciamento.

## Alteracoes

### 1. `src/hooks/useManageStore.ts`
- Na funcao `createBusiness`, adicionar `oculto: true` no objeto de insercao para que toda loja nova comece oculta.

### 2. `src/components/manage-store/ManageStoreInfo.tsx`
- Adicionar o campo `oculto` no estado do formulario, inicializado com `business.oculto`.
- Adicionar um novo switch na secao "Opcoes" com o label **"Visivel no aplicativo"** (invertendo a logica: checked = nao oculto).
- Posicionar esse switch como o primeiro item da lista de opcoes, destacando sua importancia.
- Incluir `oculto` no objeto enviado ao `onSave`.

## Detalhes tecnicos

- O campo `oculto` ja existe na tabela `business_profiles` e a view `business_profiles_public` ja filtra por `oculto IS NULL OR oculto = false`.
- A logica do switch sera invertida para facilitar o entendimento: o switch mostra "Visivel no aplicativo" e quando ativado, seta `oculto = false`. Quando desativado, seta `oculto = true`.
- No formulario: `checked={!form.oculto}` e `onCheckedChange={v => handleChange('oculto', !v)}`.

