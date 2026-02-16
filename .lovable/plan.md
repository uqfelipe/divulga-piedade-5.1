

# Adicionar campo para alterar o link da loja

## Resumo
Adicionar um campo editavel no formulario de informacoes da loja (`/gerenciar-loja` > aba Info) que permite ao usuario personalizar o slug da URL da loja. O usuario podera ver e editar o link completo (ex: `divulgapiedade.com/c/mercadinho-bom-preco`).

## Alteracoes

### 1. `src/components/manage-store/ManageStoreInfo.tsx`
- Adicionar o campo `slug` no estado do formulario, inicializado com `business.slug`
- Adicionar uma secao visual "Link da Loja" dentro do card de Informacoes Basicas (ou como card separado no topo)
- O campo mostra um preview do link completo: `divulgapiedade.com/c/` + slug editavel
- O slug e formatado automaticamente ao digitar: lowercase, sem acentos, espacos viram hifens, apenas letras/numeros/hifens permitidos
- Incluir o `slug` no objeto enviado ao `onSave`

### 2. `src/hooks/useManageStore.ts`
- Nenhuma alteracao necessaria -- o `updateStoreInfo` ja aceita qualquer campo parcial de `StoreBusiness` e envia ao banco. O campo `slug` ja existe na interface `StoreBusiness`.

## Detalhes tecnicos

- O campo slug sera sanitizado no front-end com regex: `value.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-')`
- O banco ja tem uma funcao `generate_business_slug` que garante unicidade, porem aqui o usuario esta definindo manualmente. Se houver conflito, o erro do banco sera capturado e exibido via toast.
- O campo tera um icone de `Link` e texto auxiliar mostrando o URL completo como preview.
