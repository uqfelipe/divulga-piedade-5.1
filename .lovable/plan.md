

## Remover busca de foto via Gravatar

Manter apenas a busca automática de foto pelo WhatsApp durante o cadastro, removendo toda a lógica do Gravatar.

### Alteracoes

**1. `src/hooks/auth/useSignupForm.ts`**
- Remover estados `gravatarUrl` e `isFetchingGravatar` e `fetchGravatarTimeoutRef`
- Remover funcao `fetchGravatarAvatar`
- Simplificar `handleEmailChange` para apenas setar o email (sem busca de Gravatar)
- Remover `gravatarUrl` da logica de validacao e do fluxo de upload de avatar
- Remover `isFetchingGravatar` do retorno do hook
- Remover import de `getGravatarUrl`

**2. `src/components/auth/SignupForm.tsx`**
- Remover referencia a `isFetchingGravatar` (se houver spinner vinculado)
- Atualizar texto de ajuda para mencionar apenas WhatsApp

**3. `src/utils/md5.ts`**
- Remover o arquivo, ja que era usado exclusivamente para o Gravatar

### Resultado
- A foto de perfil sera buscada apenas pelo WhatsApp (via Uazapi)
- Prioridade de foto: Upload Manual > Foto do WhatsApp
- Cadastro mais simples e sem dependencia do Gravatar

