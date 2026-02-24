
## Corrigir redirecionamento OAuth do Clerk

### Problema
Apos o login com Google, o Clerk redireciona para a propria pagina do Clerk (`composed-cicada-14.accounts.dev`) com a mensagem "Clerk cannot redirect to your application". Isso acontece porque:

1. As URLs de redirecionamento estao hardcoded como `https://divulgapiedade.com`, mas voce esta testando de outro dominio
2. O dominio de onde voce testa precisa estar registrado no Clerk Dashboard

### Correcao no codigo

**Arquivo: `src/contexts/AuthContext.tsx`**
- Trocar `const baseUrl = 'https://divulgapiedade.com'` por `const baseUrl = window.location.origin`
- Isso garante que o redirecionamento funcione tanto no preview do Lovable quanto em producao

### Configuracao no Clerk Dashboard (manual)

Voce precisa adicionar as seguintes URLs nas configuracoes do Clerk:

1. Acesse o Clerk Dashboard -> Settings -> Paths (ou Redirect URLs)
2. Adicione estas URLs como permitidas:
   - `https://divulgapiedade.com/sso-callback`
   - `https://id-preview--6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovable.app/sso-callback`
   - `https://divulgapiedade.com/`
   - `https://id-preview--6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovable.app/`

### Resumo tecnico

| Arquivo | Mudanca |
|---|---|
| `src/contexts/AuthContext.tsx` | Linha 251: trocar URL hardcoded por `window.location.origin` |

Mudanca simples de 1 linha que resolve o problema de redirecionamento em qualquer ambiente.
