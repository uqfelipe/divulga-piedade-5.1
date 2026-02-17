

## Plano: Substituir Login Google por Login WhatsApp com Modal

### O que vai mudar

Na pagina de login, o botao "Entrar com Google" sera substituido por um botao "Entrar com WhatsApp" com icone do WhatsApp. Ao clicar, abre um modal (Dialog) com o fluxo completo de login via codigo OTP enviado pelo WhatsApp.

### Etapas

1. **Modificar `src/pages/Login.tsx`**
   - Remover toda a logica do Google OAuth (funcao `handleGoogleLogin`, imports do supabase e useToast)
   - Substituir o botao do Google por um botao "Entrar com WhatsApp" com icone verde do WhatsApp
   - Adicionar um Dialog (modal) que abre ao clicar no botao
   - Dentro do modal, renderizar o componente `WhatsAppLoginForm` ja existente

2. **Modificar `src/components/auth/WhatsAppLoginForm.tsx`**
   - Remover o botao "Entrar com Google" que existe dentro do componente (linhas 220-233)
   - Remover a funcao `handleGoogleLogin` e imports relacionados
   - Manter apenas o fluxo WhatsApp puro (telefone -> codigo -> registro se necessario)

### Detalhes tecnicos

- O modal usara o componente `Dialog` do Radix UI ja instalado no projeto
- O icone do WhatsApp sera um SVG inline
- As edge functions `whatsapp-send-code`, `whatsapp-verify-code` e `whatsapp-auth` ja estao implementadas e funcionais -- nenhuma alteracao necessaria
- Os secrets `WHATSAPI_URL` e `WHATSAPI_TOKEN` ja estao configurados
- A tabela `whatsapp_verification_codes` ja existe no banco

### Fluxo do usuario

1. Usuario acessa `/login` e ve o formulario de email/senha
2. Abaixo, ve o botao "Entrar com WhatsApp"
3. Ao clicar, abre o modal pedindo o numero de telefone
4. Digita o numero, recebe codigo no WhatsApp
5. Digita o codigo no modal
6. Se ja tem conta: login automatico
7. Se nao tem conta: pede o nome e cria a conta

