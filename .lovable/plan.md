

## Corrigir Login com Google (OAuth) no Clerk

### Problema
O login com Google nao funciona. A documentacao oficial do Clerk exige que o `ClerkProvider` esteja em `main.tsx`, mas atualmente ele esta em `App.tsx`. Alem disso, ha problemas com a configuracao de redirect URLs e a estrategia de OAuth.

### Alteracoes necessarias

#### 1. Mover ClerkProvider para main.tsx
De acordo com a documentacao oficial, o `ClerkProvider` deve envolver toda a aplicacao a partir de `main.tsx`. Isso garante que os hooks do Clerk (`useSignIn`, `useSignUp`, `useAuth`) estejam disponiveis em todos os componentes, incluindo durante o callback OAuth.

**Arquivo: `src/main.tsx`**
- Importar `ClerkProvider` e `@clerk/clerk-react`
- Envolver `<App />` com `<ClerkProvider>`
- Usar `publishableKey` a partir de `VITE_CLERK_PUBLISHABLE_KEY`
- Adicionar `afterSignOutUrl="/"` (conforme docs atuais)

**Arquivo: `src/App.tsx`**
- Remover `ClerkProvider` e todas as props relacionadas (`signInUrl`, `signUpUrl`, `signInForceRedirectUrl`, `signUpForceRedirectUrl`, `appearance`)
- Remover import do `ClerkProvider` de `@clerk/clerk-react`
- Manter todos os outros providers na mesma ordem

#### 2. Mover configuracao de appearance e rotas para main.tsx
As props `signInUrl`, `signUpUrl`, `signInForceRedirectUrl`, `signUpForceRedirectUrl` e o bloco `appearance` que suprime a UI do Clerk serao movidas junto com o `ClerkProvider` para `main.tsx`.

#### 3. Configuracao no Clerk Dashboard (manual)
Para que o Google OAuth funcione, voce precisa verificar no Clerk Dashboard:

1. Acesse **dashboard.clerk.com** > instancia `composed-cicada-14`
2. Va em **Configure** > **Social connections**
3. Verifique se **Google** esta habilitado
4. Em **Configure** > **Paths** > **Redirect URLs**, adicione:
   - A URL do preview do Lovable: `https://id-preview--6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovable.app/sso-callback`
   - Se tiver dominio publicado, adicione tambem: `https://seudominio.com/sso-callback`

### Resumo das mudancas em codigo

| Arquivo | Acao |
|---------|------|
| `src/main.tsx` | Adicionar `ClerkProvider` envolvendo `<App />` com todas as props de configuracao |
| `src/App.tsx` | Remover `ClerkProvider` e seus imports, mantendo os demais providers |

### Resultado esperado
Com o `ClerkProvider` no nivel correto (`main.tsx`), o SDK do Clerk sera inicializado antes de qualquer rota ou componente, garantindo que o fluxo OAuth (redirect para Google e callback em `/sso-callback`) funcione corretamente.

