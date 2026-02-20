
# Corrigir Exibição da Imagem de Banimento para Imagens de Produtos da Loja

## Problema Identificado

O fluxo atual para imagens de produtos tem exatamente o mesmo problema que foi corrigido anteriormente para avatars e capas de perfil:

1. Upload da imagem para o bucket `product-images` → URL pública obtida
2. `moderate-content` edge function é invocada com a URL
3. **Edge function (servidor)**: detecta conteúdo impróprio → bane o usuário → salva a URL em `ban_image_url`
4. **Cliente** (`useManageStore.ts`): recebe `safe === false` → **chama `deleteFromStorage`** → apaga o arquivo do bucket

Resultado: `ban_image_url` fica salva no banco apontando para um arquivo que não existe mais → imagem quebrada na página `/banido`.

O mesmo problema existe para as imagens de **logo**, **capa** e **galeria da loja** — todas chamam `deleteFromStorage` quando a moderação falha.

## Causa Raiz

A função `moderate-content` **sempre** bane o usuário e salva `ban_image_url` quando detecta conteúdo impróprio — não importa se é perfil ou produto. O cliente não deveria apagar o arquivo, pois ele é a evidência do banimento.

## Solução

Remover **todas** as chamadas de `deleteFromStorage` dentro dos blocos `if (!safe)` em `useManageStore.ts`. O arquivo deve permanecer no Storage como evidência, assim como foi feito com `useAvatarActions.tsx` e `useCoverActions.tsx`.

### Blocos a modificar em `src/hooks/useManageStore.ts`

**1. `uploadProductImage`** — remover:
```ts
// REMOVER:
await deleteFromStorage(url, 'product-images');
```

**2. `uploadAvatar`** — remover:
```ts
// REMOVER:
await deleteFromStorage(url, 'business-images');
```

**3. `uploadCover`** — remover:
```ts
// REMOVER:
await deleteFromStorage(url, 'business-images');
```

**4. `addGalleryPhoto`** — remover:
```ts
// REMOVER:
await deleteFromStorage(url, 'business-images');
```

A função auxiliar `deleteFromStorage` pode ser mantida no arquivo (pode ser útil em outros contextos), mas não deve ser chamada nos fluxos de moderação.

## Resultado Esperado

Quando um usuário tenta subir uma imagem de produto com conteúdo pornográfico:
1. Imagem fica armazenada no bucket `product-images` (como evidência)
2. Edge function bane o usuário e salva a URL corretamente em `ban_image_url`
3. Página `/banido` exibe a imagem reprovada corretamente
4. Painel admin exibe a imagem de evidência ao clicar no badge "Banido"

## Arquivo Modificado

| Arquivo | Alteração |
|---|---|
| `src/hooks/useManageStore.ts` | Remover `deleteFromStorage(...)` dos 4 fluxos de moderação reprovada |
