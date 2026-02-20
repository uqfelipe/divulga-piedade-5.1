
# Limpezas de Prioridade Média — Estado Atual e Ação Pendente

## Diagnóstico: O Que Já Foi Feito

As limpezas anteriores já resolveram dois dos três itens:

- `useUserAvatar.ts` — canal Realtime duplicado já removido. O arquivo contém apenas o `fetchAvatar` simples, sem nenhuma chamada a `supabase.channel`.
- `UserProfileTabs.tsx` — interface já limpa. A `UserProfileTabsProps` contém apenas `sellItems: SellItem[]`, e os dois chamadores (`UserProfile.tsx` e `UserProfileByUsername.tsx`) já passam somente esse campo.

## O Que Ainda Falta Fazer

### `useManageStore.ts` — `removeGalleryPhoto` não apaga o arquivo do Storage

A função local `deleteFromStorage` foi removida corretamente, mas isso deixou `removeGalleryPhoto` com um vazamento de storage: ela remove a URL do array `fotos` no banco de dados, mas **não apaga o arquivo físico do bucket `business-images`**. O espaço em disco continua ocupado indefinidamente.

**Fluxo atual (incorreto):**
```
removeGalleryPhoto(url)
  → filtra o array local
  → UPDATE business_profiles SET fotos = [...]  ✅
  → arquivo permanece no bucket ❌ (vazamento)
```

**Fluxo esperado (correto):**
```
removeGalleryPhoto(url)
  → filtra o array local
  → UPDATE business_profiles SET fotos = [...]  ✅
  → deleteStorageImages(url)                     ✅ (apaga do bucket)
```

## Mudança Técnica

### Arquivo: `src/hooks/useManageStore.ts`

1. Adicionar import de `deleteStorageImages` de `@/utils/storageHelpers`
2. Dentro de `removeGalleryPhoto`, após o `UPDATE` no banco ser bem-sucedido, chamar `await deleteStorageImages(photoUrl)`

```ts
// Adicionar import:
import { deleteStorageImages } from '@/utils/storageHelpers';

// Dentro de removeGalleryPhoto, após o update:
const { error } = await supabase.from('business_profiles')
  .update({ fotos: newPhotos as any })
  .eq('business_id', business.business_id);
if (error) throw error;

// NOVO: apagar o arquivo do bucket
await deleteStorageImages(photoUrl);

setBusiness(prev => prev ? { ...prev, fotos: newPhotos } : null);
toast({ title: 'Foto removida!' });
```

A função `deleteStorageImages` já é robusta: usa `extractStoragePath` para extrair bucket e caminho da URL, agrupa por bucket e chama `supabase.storage.from(bucket).remove(paths)`. Não lança exceção se falhar — apenas loga o erro — então não compromete o fluxo do usuário.

## Arquivo Modificado

| Arquivo | Alteração |
|---|---|
| `src/hooks/useManageStore.ts` | Adicionar import de `deleteStorageImages` e chamá-la em `removeGalleryPhoto` após update bem-sucedido no banco |
