

# Adicionar login social com Apple, Facebook, Microsoft e TikTok

## Requisito do Clerk Dashboard (acao manual)
Antes do codigo funcionar, voce precisa habilitar cada provedor no Clerk Dashboard:
1. Acesse **Configure > Social Connections**
2. Habilite: **Apple**, **Facebook**, **Microsoft** e **TikTok**
3. Cada provedor pode exigir credenciais OAuth proprias (Client ID e Secret) configuradas no respectivo console de desenvolvedor

## Alteracoes no codigo

### 1. AuthContext - Adicionar funcoes para cada provedor
**Arquivo: `src/contexts/AuthContext.tsx`**

- Criar uma funcao generica `signInWithOAuth(strategy)` que aceita a strategy do Clerk (`oauth_apple`, `oauth_facebook`, `oauth_microsoft`, `oauth_tiktok`)
- Reutilizar a mesma logica do `signInWithGoogle`: tenta `signIn.authenticateWithRedirect`, fallback para `signUp.authenticateWithRedirect`
- Exportar funcoes individuais: `signInWithApple`, `signInWithFacebook`, `signInWithMicrosoft`, `signInWithTikTok`
- Atualizar a interface `AuthContextType` com as novas funcoes

### 2. EmailLoginForm - Adicionar botoes sociais
**Arquivo: `src/components/auth/EmailLoginForm.tsx`**

- Adicionar icones SVG para Apple, Facebook, Microsoft e TikTok
- Criar botoes para cada provedor abaixo do botao do Google
- Cada botao chama a respectiva funcao de login do AuthContext
- Manter o mesmo estilo visual dos botoes (h-14, rounded-xl, etc.)
- Adicionar estados de loading individuais para cada botao

### 3. SignupForm - Adicionar os mesmos botoes
**Arquivo: `src/components/auth/SignupForm.tsx`**

- Replicar os botoes sociais na tela de cadastro para consistencia

### Detalhes tecnicos

A funcao generica sera:

```text
signInWithOAuth(strategy: string):
  1. Tenta signIn.authenticateWithRedirect({ strategy, redirectUrl: '/sso-callback', redirectUrlComplete: '/' })
  2. Se falhar, tenta signUp.authenticateWithRedirect com os mesmos parametros
  3. Retorna { error, data }
```

Strategies do Clerk:
- Apple: `oauth_apple`
- Facebook: `oauth_facebook`  
- Microsoft: `oauth_microsoft`
- TikTok: `oauth_tiktok`

O callback SSO (`/sso-callback`) ja existente trata todos os provedores OAuth automaticamente, nao precisa de alteracao.

