

## Corrigir foto de perfil: busca automatica via WhatsApp e atualizacao manual

Dois problemas identificados:

### Problema 1: Foto do WhatsApp nunca e buscada automaticamente
A edge function `fetch-whatsapp-avatar` existe no backend, mas **nenhuma pagina do app a chama**. Quando o usuario salva o WhatsApp (no perfil, no CompleteSellProfile ou no CompleteProfile), a funcao nao e invocada para buscar a foto automaticamente.

### Problema 2: Foto nao atualiza apos upload manual
O `useProfileData` adiciona `?t=${Date.now()}` ao `avatarUrl` em cada render, o que causa re-renders infinitos e conflito de cache. Alem disso, o `handleAvatarUpdate` faz `window.location.reload()` com setTimeout de 500ms, que compete com `queryClient.invalidateQueries`.

---

### Plano de correcao

**1. Criar hook `useWhatsAppAvatar` para buscar foto automaticamente**
- Novo arquivo `src/hooks/profile/useWhatsAppAvatar.ts`
- Recebe o numero de WhatsApp e o userId
- Chama a edge function `fetch-whatsapp-avatar` quando o WhatsApp e salvo
- Se retornar uma URL, atualiza `profiles.avatar_url` somente se o usuario ainda nao tiver foto manual

**2. Integrar a busca automatica nas paginas de cadastro**
- `src/pages/CompleteSellProfile.tsx`: apos salvar o WhatsApp com sucesso, chamar o hook para buscar a foto
- `src/pages/CompleteProfile.tsx`: idem
- `src/pages/Profile.tsx`: ao salvar WhatsApp no campo editavel, chamar a busca automatica (somente se avatar_url estiver vazio)

**3. Corrigir o cache-busting do avatar no `useProfileData`**
- Remover `?t=${Date.now()}` do `displayProfile.avatarUrl` (causa re-render infinito pois `Date.now()` muda a cada render)
- Usar a URL direta do `profile.avatar_url` sem timestamp

**4. Corrigir o fluxo de atualizacao manual no `useAvatarActions`**
- Remover o `setTimeout(() => window.location.reload(), 500)` 
- Manter apenas o `queryClient.invalidateQueries` que ja forca o refetch correto dos dados
- Adicionar uma key de cache (`avatarVersion`) no estado local para forcar re-render do componente Avatar sem reload da pagina inteira

---

### Detalhes tecnicos

**useWhatsAppAvatar.ts** tera esta logica:
```text
1. Recebe whatsappNumber (limpo, so digitos) e userId
2. Chama supabase.functions.invoke('fetch-whatsapp-avatar', { body: { phone: number } })
3. Se avatar_url retornado e nao-nulo:
   a. Verifica se o usuario ja tem avatar_url no perfil
   b. Se nao tiver, atualiza profiles.avatar_url com a URL do WhatsApp
   c. Invalida a query ['profile', userId]
```

**displayProfile.avatarUrl** passara de:
```text
profile.avatar_url ? `${profile.avatar_url}?t=${Date.now()}` : ...
```
Para:
```text
profile.avatar_url || user?.avatarUrl || ""
```

**handleAvatarUpdate** removera o `window.location.reload()` e confiara no `invalidateQueries` + callback `onAvatarUploaded` que ja faz `refetch()` na pagina Profile.

