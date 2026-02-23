
# Login com Google via Firebase (bridging com Supabase)

## Abordagem

O Firebase vai cuidar **apenas** do popup do Google. Após o login, o ID token do Google sera enviado para o Supabase via `signInWithIdToken()`, mantendo toda a infraestrutura existente (profiles, RLS, sessoes, etc.) funcionando normalmente.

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
  Trigger handle_new_user() cria o profile automaticamente
        |
  App funciona como sempre
```

## Pre-requisitos (feitos por voce)

1. Criar projeto no Firebase Console
2. Ativar Google como provedor de login
3. Registrar app web e copiar o `firebaseConfig`
4. **No Supabase Dashboard**: ir em Authentication > Providers > Google e ativar, colocando o mesmo Client ID e Client Secret do Google Cloud Console

## Arquivos a criar/modificar

### 1. Instalar dependencia

- `firebase` (pacote npm)

### 2. Criar `src/lib/firebase.ts`

Arquivo de configuracao do Firebase com o `firebaseConfig` que voce fornecer. Exporta `auth` do Firebase.

### 3. Modificar `src/contexts/AuthContext.tsx`

- Importar `GoogleAuthProvider`, `signInWithPopup` do Firebase
- Reescrever `signInWithGoogle` para:
  1. Abrir popup via Firebase (`signInWithPopup`)
  2. Extrair o `id_token` do resultado
  3. Chamar `supabase.auth.signInWithIdToken({ provider: 'google', token })` 
  4. Retornar resultado normalmente
- O resto do AuthContext (email/password, session, signOut) nao muda

### 4. Modificar `src/components/auth/EmailLoginForm.tsx`

- Adicionar botao "Entrar com Google" com icone do Google
- Separador visual "ou" entre o botao Google e o formulario de email
- O botao chama `signInWithGoogle()` do AuthContext

### 5. Modificar `src/pages/Login.tsx`

- Nenhuma mudanca necessaria (o EmailLoginForm ja esta dentro do Card)

### 6. Modificar `src/pages/Signup.tsx` (opcional)

- Adicionar o mesmo botao "Entrar com Google" na pagina de cadastro, ja que o Google cria a conta automaticamente

## Detalhes tecnicos

| Item | Detalhe |
|---|---|
| Pacote novo | `firebase` |
| Arquivos novos | `src/lib/firebase.ts` |
| Arquivos modificados | `AuthContext.tsx`, `EmailLoginForm.tsx` |
| Supabase config necessario | Ativar provider Google no dashboard com Client ID/Secret |
| Breaking changes | Nenhum - email/senha continua funcionando igual |
| Trigger existente | `handle_new_user()` ja cria o profile automaticamente para novos usuarios |

## Importante

Para o `signInWithIdToken` funcionar no Supabase, voce precisa:
1. Ir no **Supabase Dashboard > Authentication > Providers > Google**
2. Ativar o Google
3. Colar o **Client ID** e **Client Secret** do mesmo projeto Google Cloud que o Firebase usa
4. O Client ID fica em: Google Cloud Console > APIs & Services > Credentials > OAuth 2.0 Client IDs

Sem essa configuracao no Supabase, o `signInWithIdToken` vai retornar erro.
