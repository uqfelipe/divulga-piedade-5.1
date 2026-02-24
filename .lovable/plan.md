
## Adicionar Administradores ao Sistema

### Situacao atual
- **caratynga@gmail.com** — encontrado (ID: `99b4a1a9-06f4-4caa-b1d0-5d91e9b8a8de`)
- **uqfelipe@gmail.com** — encontrado (ID: `1215cdfe-86cb-4d7e-98b9-0e09cb107648`)
- **piedadedivulga@gmail.com** — NAO encontrado no banco. Este usuario ainda nao criou conta no app.

### Plano

1. Executar uma migracao SQL para inserir o role `admin` na tabela `user_roles` para os 2 usuarios encontrados:

```text
INSERT INTO user_roles (user_id, role)
VALUES
  ('99b4a1a9-06f4-4caa-b1d0-5d91e9b8a8de', 'admin'),
  ('1215cdfe-86cb-4d7e-98b9-0e09cb107648', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
```

2. Para **piedadedivulga@gmail.com**: este email precisa primeiro fazer login/criar conta no app. Depois de criada a conta, sera possivel adicioná-lo como admin pelo painel administrativo ou por outro comando SQL.

### Resultado esperado
- Os 2 usuarios terao acesso total ao painel `/admin` com todas as permissoes de administrador (gerenciar usuarios, noticias, anuncios, comercios, configuracoes do sistema, etc).

### Arquivos alterados
- Nenhum arquivo de codigo sera alterado — apenas uma insercao na tabela `user_roles` do banco de dados.
