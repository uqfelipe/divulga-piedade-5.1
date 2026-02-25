

## Corrigir validacao de perfil no botao "Anunciar Item"

### Problema
Quando o usuario clica em "Anunciar Item" na pagina `/sell-items`, o componente `CreateSellItemCard` verifica se o perfil tem WhatsApp e foto. Porem, se os dados do perfil ainda estao carregando (`profile` e `null`/`undefined`), a verificacao falha e redireciona o usuario para `/complete-sell-profile` mesmo que ele ja tenha esses dados preenchidos.

### Solucao
Adicionar verificacao do estado de carregamento (`isLoading`) antes de validar os campos do perfil. Se os dados ainda estao carregando, aguardar antes de tomar a decisao.

### Mudanca

**`src/components/sellItems/CreateSellItemCard.tsx`**

- Extrair `isLoading` do hook `useProfileData()`
- Na funcao `handleNavigateToCreateSellItem`, antes de verificar WhatsApp e avatar:
  - Se `isLoading` for `true`, exibir um toast informativo pedindo para aguardar e retornar sem redirecionar
  - Somente validar os campos quando `profile` ja estiver carregado

```text
Antes:
  const { profile } = useProfileData();
  ...
  const hasWhatsapp = profile?.whatsapp ...
  const hasAvatar = profile?.avatar_url ...

Depois:
  const { profile, isLoading: profileLoading } = useProfileData();
  ...
  if (profileLoading) {
    toast({ title: "Aguarde", description: "Carregando seus dados..." });
    return;
  }
  const hasWhatsapp = profile?.whatsapp ...
  const hasAvatar = profile?.avatar_url ...
```

### Arquivo editado
- `src/components/sellItems/CreateSellItemCard.tsx` (unica mudanca)

