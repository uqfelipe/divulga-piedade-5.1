

## Limpeza de imports no UserProfile.tsx

Remover os imports que nao sao mais utilizados apos a remocao dos cards de WhatsApp e Email:

### Alteracoes em `src/pages/UserProfile.tsx`

- Remover `MessageCircleMore` e `Mail` da linha de import do `lucide-react`
- Remover o import de `formatPhone` de `@/utils/phoneMask`

