

# Texto dinâmico no menu: "Criar Loja" vs "Gerenciar Comércio"

## O que muda

No dropdown do avatar (Header), o item "Gerenciar Loja" passará a mostrar:
- **"Criar Loja"** se o usuário ainda nao tem um comércio cadastrado
- **"Gerenciar Comércio"** se o usuário ja possui um comércio

## Como implementar

### 1. Criar hook leve: `src/hooks/useHasStore.ts`

Um hook simples que faz uma query leve (`count`) na tabela `business_profiles` para verificar se o usuário tem loja, sem carregar todos os dados. Usa React Query para cache eficiente.

```typescript
// Retorna { hasBusiness: boolean, isLoading: boolean }
// Query: SELECT count(*) FROM business_profiles WHERE user_id = X OR acesso_email ILIKE email
```

### 2. Modificar `src/components/Header.tsx`

- Importar o novo hook `useHasStore`
- Alterar o `DropdownMenuItem` de "Gerenciar Loja" para exibir o texto dinamicamente:
  - `hasBusiness ? "Gerenciar Comércio" : "Criar Loja"`

## Arquivos

| Arquivo | Acao |
|---|---|
| `src/hooks/useHasStore.ts` | Novo - hook leve com count query |
| `src/components/Header.tsx` | Modificado - texto dinamico no menu |

## Detalhes tecnicos

- O hook usa `supabase.from('business_profiles').select('business_id', { count: 'exact', head: true })` para ser o mais leve possivel (nao transfere dados, so conta)
- Verifica tanto por `user_id` quanto por `acesso_email` (mesmo padrao do `useManageStore`)
- Cache via React Query com `staleTime` alto para nao re-buscar a cada render

