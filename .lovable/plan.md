

# Pagina de Gerenciar Loja

## Resumo
Criar uma pagina completa em `/gerenciar-loja` onde o usuario logado pode gerenciar sua loja (se tiver uma associada ao seu email ou user_id). A pagina tera 3 abas: Produtos, Informacoes e Fotos.

## Como funciona a associacao
O sistema ja possui a funcao `can_edit_business` que verifica se o usuario e dono da loja (por `user_id` ou `acesso_email`). Usaremos essa logica para buscar a loja do usuario.

## Arquivos a criar

### 1. `src/pages/ManageStore.tsx`
Pagina principal protegida que:
- Busca a loja do usuario logado (query por `user_id` ou email via `acesso_email`)
- Se nao encontrar loja, mostra mensagem "Voce nao possui uma loja cadastrada"
- Se encontrar, exibe 3 abas com as funcionalidades

### 2. `src/components/manage-store/ManageStoreProducts.tsx`
Aba de gerenciamento de produtos:
- Lista todos os produtos da loja (vindos do JSONB `products`)
- Botao "Adicionar Produto" que abre um dialog/formulario
- Cada produto tem botoes de Editar e Excluir
- Formulario com: nome, preco, descricao, categoria, imagens (upload para bucket `product-images`), estoque (sim/nao), promocao (sim/nao), preco original
- Salvar atualiza o campo JSONB `products` na tabela `business_profiles`

### 3. `src/components/manage-store/ManageStoreInfo.tsx`
Aba de edicao das informacoes:
- Formulario com todos os campos editaveis: nome, descricao, categoria, telefone, whatsapp, email, website, instagram, facebook
- Endereco: rua, numero, bairro, cidade, estado, CEP
- Horario de funcionamento (editar JSON)
- Opcoes: delivery, retirada, aceita cartao, aceita pix, loja aberta
- Botao salvar que faz update na tabela `business_profiles`

### 4. `src/components/manage-store/ManageStorePhotos.tsx`
Aba de fotos:
- Alterar avatar/logo da loja (reutiliza hook `useBusinessImageUpload`)
- Alterar foto de capa
- Galeria de fotos (campo `fotos` JSONB) - adicionar/remover fotos

### 5. `src/components/manage-store/ProductFormDialog.tsx`
Dialog reutilizavel para criar/editar produto:
- Campos do formulario de produto
- Upload de multiplas imagens
- Validacao de campos obrigatorios (nome, preco)

### 6. `src/hooks/useManageStore.ts`
Hook que encapsula a logica:
- Buscar loja do usuario
- CRUD de produtos (manipular array JSONB)
- Atualizar informacoes da loja
- Upload de imagens

## Arquivos a modificar

### 7. `src/routes/index.tsx`
- Adicionar rota protegida `/gerenciar-loja` apontando para `ManageStore`

### 8. `src/components/Header.tsx`
- Alterar o item "Gerenciar Loja" do dropdown para navegar para `/gerenciar-loja` ao inves de abrir link externo

## Detalhes tecnicos

- Produtos sao armazenados como JSONB no campo `products` da tabela `business_profiles`
- Imagens de produtos vao para o bucket `product-images` (ja existente)
- Imagens da loja (avatar/cover) vao para o bucket `business-images` (ja existente)
- A busca da loja do usuario usa query: `business_profiles` filtrado por `user_id = auth.uid()` OU verificando `acesso_email` via RPC `can_edit_business`
- As RLS policies ja permitem que o dono/acesso_email faca update na loja
- Nao e necessaria nenhuma migracao de banco de dados

## Fluxo do usuario

```text
Menu do perfil (avatar) -> "Gerenciar Loja"
  -> Se nao tem loja: mensagem informativa
  -> Se tem loja:
     -> Aba Produtos: lista, adicionar, editar, excluir produtos
     -> Aba Informacoes: editar dados da loja
     -> Aba Fotos: alterar logo, capa e galeria
```

