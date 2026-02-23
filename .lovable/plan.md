

# Login com Google via Firebase (bridging com Supabase)

## Resumo

Adicionar botao "Entrar com Google" nas paginas de Login e Cadastro. O Firebase cuida apenas do popup do Google, e o token resultante e enviado ao Supabase para manter toda a infraestrutura existente funcionando (profiles, RLS, sessoes).

## Fluxo

```text
Usuario clica "Entrar com Google"
        |
  Firebase abre popup Google
        |
  Usuario escolhe a conta
        |
  Firebase retorna credential com id_token
        |
  supabase.auth.signInWithIdToken({ provider: 'google', token: id_token })
        |
  Supabase cria/loga o usuario normalmente
        |
  Trigger handle_new_user() cria o profile
        |
  App funciona como sempre
```

## Arquivos a criar

### 1. `src/lib/firebase.ts`
- Inicializa o Firebase com o config fornecido
- Exporta `auth` (Firebase Auth instance)
- Analytics so inicializa no browser (evita erro em SSR)

## Arquivos a modificar

### 2. `src/contexts/AuthContext.tsx`
- Importar `GoogleAuthProvider` e `signInWithPopup` do Firebase
- Reescrever `signInWithGoogle` para:
  1. Abrir popup via Firebase
  2. Extrair `id_token` do credential
  3. Chamar `supabase.auth.signInWithIdToken({ provider: 'google', token })`
- Tudo mais (email/senha, session, signOut) continua igual

### 3. `src/components/auth/EmailLoginForm.tsx`
- Adicionar botao "Entrar com Google" no topo do formulario com icone SVG do Google
- Separador visual "ou" entre o botao e os campos de email/senha
- O botao chama `signInWithGoogle()` do AuthContext

### 4. `src/pages/Signup.tsx`
- Adicionar o mesmo botao "Entrar com Google" acima do formulario de cadastro
- Mesmo separador visual "ou"

## Dependencia nova

- `firebase` (pacote npm)

## Pre-requisito do usuario (configuracao no Supabase Dashboard)

Para o `signInWithIdToken` funcionar, voce precisa:
1. Ir no **Supabase Dashboard > Authentication > Providers > Google**
2. Ativar o provider Google
3. Colar o **Client ID** e **Client Secret** do mesmo projeto Google Cloud que o Firebase usa
4. O Client ID fica em: Google Cloud Console > APIs & Services > Credentials > OAuth 2.0 Client IDs

Sem isso, o login vai retornar erro.

## Detalhes tecnicos

| Item | Detalhe |
|---|---|
| Pacote novo | firebase |
| Arquivo novo | src/lib/firebase.ts |
| Arquivos modificados | AuthContext.tsx, EmailLoginForm.tsx, Signup.tsx |
| Breaking changes | Nenhum |
| Trigger existente | handle_new_user() cria profile automaticamente |
| Firebase config | apiKey, authDomain, projectId, etc. ja fornecidos pelo usuario |

