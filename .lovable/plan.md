

## Isentar administradores e verificados do pagamento para anunciar

### O que sera feito

Atualmente, apenas usuarios com selo "Verificado" podem publicar anuncios sem pagar a taxa. Administradores e moderadores precisam pagar normalmente. A mudanca fara com que administradores (e moderadores) tambem publiquem diretamente, sem passar pela tela de pagamento.

### Alteracoes

**Arquivo: `src/pages/CreateSellItem.tsx`**

1. Importar o hook `useUserRole` para verificar se o usuario logado e admin/moderador.
2. Na logica de publicacao (linha ~274), expandir a condicao `if (profile?.is_verified)` para incluir admins/moderadores:
   - Antes: `if (profile?.is_verified)`
   - Depois: `if (profile?.is_verified || isAdmin || isModerator)`
3. Na funcao `canPublish()` e nos textos informativos sobre a taxa, tambem considerar admin/moderador como isento.

Nenhuma alteracao no banco de dados e necessaria. A verificacao de role ja existe via `useUserRole` que consulta a tabela `user_roles`.

