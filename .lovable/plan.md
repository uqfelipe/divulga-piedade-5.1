

## Extrair `useBanCheck` para hook dedicado

Tarefa simples de refatoracao: mover o hook `useBanCheck` (linhas 95-114 de `src/routes/index.tsx`) para um arquivo proprio e atualizar o import no router.

### Mudancas

1. **Criar `src/hooks/useBanCheck.ts`**
   - Mover a funcao `useBanCheck` para este arquivo
   - Importar `useState` e `useEffect` do React, `useAuth` do AuthContext, e `supabase` diretamente (sem import dinamico, ja que o supabase client e leve)

2. **Atualizar `src/routes/index.tsx`**
   - Remover a definicao local de `useBanCheck` (linhas 95-114)
   - Adicionar `import { useBanCheck } from '@/hooks/useBanCheck'`

Nenhuma mudanca de comportamento - apenas reorganizacao de codigo.

