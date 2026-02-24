

## Criar Pagina de Termos de Seguranca e Privacidade

Criar uma nova pagina `/seguranca-privacidade` que combina informacoes sobre seguranca de dados e privacidade da plataforma, seguindo o mesmo layout das paginas existentes (`PrivacyPolicy.tsx` e `TermsOfUse.tsx`).

### Mudancas

1. **Criar `src/pages/SecurityPrivacy.tsx`**
   - Seguir o mesmo padrao visual das paginas existentes (header sticky com botao voltar, container max-w-3xl, prose styling)
   - Conteudo em portugues cobrindo:
     - Compromisso com seguranca
     - Medidas de protecao de dados (criptografia, autenticacao segura, backups)
     - Armazenamento e processamento de dados
     - Seguranca de pagamentos
     - Protecao contra acessos nao autorizados
     - Direitos do usuario (LGPD)
     - Como reportar vulnerabilidades
     - Contato
   - Incluir SEO com o hook `useSEO`

2. **Atualizar `src/routes/index.tsx`**
   - Adicionar lazy import para `SecurityPrivacy`
   - Adicionar rota `/seguranca-privacidade`

### Detalhes tecnicos

A pagina reutiliza os mesmos componentes e padroes das paginas de Politica de Privacidade e Termos de Uso: `Button` do shadcn, `ArrowLeft` do lucide-react, `useNavigate` do react-router-dom, e o hook `useSEO`. Nenhuma dependencia nova sera necessaria.

