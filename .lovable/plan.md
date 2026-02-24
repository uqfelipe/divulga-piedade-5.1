
# Plano de Migração: Clerk para Auth0

Este plano detalha a substituição completa do Clerk pelo Auth0, mantendo a estrutura existente do aplicativo e a integração com o Supabase.

## 1. Dependências
- Remover `@clerk/clerk-react`
- Adicionar `@auth0/auth0-react`

## 2. Configuração de Ambiente
Você precisará adicionar as chaves do Auth0 no seu arquivo `.env` (ou `.env.local`). Instruções detalhadas serão fornecidas após a aprovação.
- `VITE_AUTH0_DOMAIN`
- `VITE_AUTH0_CLIENT_ID`

## 3. Integração no `src/App.tsx`
- Substituir o `ClerkProvider` pelo `Auth0Provider`.
- Configurar o provider com as variáveis de ambiente e URL de redirecionamento.

## 4. Refatoração do `AuthContext.tsx`
O coração da autenticação será reescrito para usar os hooks do Auth0:
- **Login/Cadastro**: As funções `signInWith...` e `signUpWith...` serão adaptadas para usar `loginWithRedirect()` do Auth0 (Universal Login).
    - O formulário inline de email/senha será substituído pelo redirecionamento seguro do Auth0.
- **Logout**: Usará `logout()` do Auth0.
- **Usuário**: O objeto `user` será mapeado a partir dos dados do Auth0 (`sub`, `email`, `picture`, `name`).
- **Integração Supabase**: Implementaremos um mecanismo para expor o token do Auth0 (`getAccessTokenSilently`) globalmente para que o cliente do Supabase possa interceptar as requisições e injetar o token no cabeçalho `Authorization`.

## 5. Atualização do Cliente Supabase (`client.ts`)
- Modificar a lógica de injeção de token para buscar o token do Auth0 em vez do Clerk.

## 6. Ajuste de Componentes e Rotas
- **`src/routes/index.tsx`**: Substituir o componente `<RedirectToSignIn />` (exclusivo do Clerk) por um redirecionamento para o login do Auth0.
- **Formulários de Login (`EmailLoginForm.tsx` e `SignupForm
<lov-tool-use id="thinking-12470104-e09c-42df-9fe7-2c9398f76b1f" name="lov-think" data="**Drafting Implementation Plan**

My thoughts have crystalized into a concrete implementation plan. It details the steps necessary to integrate Auth0, ranging from dependency updates in `package.json`, to changes in `AuthContext` to expose required methods, to critical UI simplification in the login and signup forms. I&apos;m especially mindful of how Auth0 interacts with Supabase, ensuring user IDs are correctly mapped for proper authentication. Finally, the plan explicitly rejects replacing core app components, opting for strategic integrations. The Auth0 app setup instructions are ready to be included.


" duration="0.121695">
</lov-tool-use>
.tsx`)**: 
    - Como o Auth0 recomenda o uso do Universal Login (página hospedada segura), os campos de input manuais serão removidos.
    - Serão substituídos por botões estilizados "Entrar com Email" ou "Criar Conta" que redirecionam para o Auth0, mantendo a estética visual do app.
- **Botões Sociais (`SocialLoginButtons.tsx`)**: Serão atualizados para chamar os métodos do novo contexto, que por sua vez acionam os fluxos do Auth0.

## 7. Configuração Necessária no Supabase (Manual)
Para que o RLS (Row Level Security) funcione, o Supabase precisa validar o token do Auth0. Isso geralmente é feito configurando o Auth0 como provedor no Supabase ou configurando chaves JWT personalizadas. Assumiremos que você configurará o Supabase para aceitar os tokens do Auth0.

## Detalhes Técnicos
- A função `get_my_uid` (RPC) continuará sendo chamada após o login para garantir o provisionamento do perfil na tabela `profiles`.
- O `user.id` passará a ser o `sub` do Auth0 (ex: `auth0|12345...`). **Atenção**: Se você já tem usuários criados com Clerk, os IDs mudarão, e eles serão tratados como novos usuários, a menos que uma migração de dados seja feita manualmente no banco.
