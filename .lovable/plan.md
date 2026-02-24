

# Unificar Servicos de Upload de Imagem

## Situacao atual

Existem **3 arquivos** com logica de upload de imagem parcialmente duplicada:

1. **`src/services/uploadImage.ts`** - Servico base (ImgBB + Supabase fallback), sem compressao
2. **`src/utils/imageUpload.ts`** - Wrapper que adiciona compressao + toast de erro, chama `uploadImagem`
3. **`src/utils/businessImageUpload.ts`** - Upload especifico para business com compressao, tambem chama `uploadImagem`

Alem disso, **`src/utils/sellItemImageUpload.ts`** tem sua propria logica de upload via Edge Function (diferente dos outros).

## Plano de unificacao

### 1. Integrar compressao diretamente em `src/services/uploadImage.ts`

Adicionar um parametro opcional `preset` a funcao `uploadImagem` para que ela faca compressao automaticamente antes do upload:

```typescript
export async function uploadImagem(
  file: File,
  bucket?: string,
  userId?: string,
  preset?: 'avatar' | 'cover' | 'post' | 'product' | 'thumbnail'
): Promise<UploadResult>
```

Quando `preset` for fornecido e o arquivo for uma imagem, comprimir antes de enviar. Se a compressao falhar, continuar com o arquivo original.

### 2. Remover `src/utils/imageUpload.ts`

Este arquivo se torna desnecessario pois `uploadImagem` agora faz compressao internamente.

Atualizar os 5 arquivos que importam `uploadImageToSupabase`:
- `src/pages/DriverEditProfile.tsx` -> usar `uploadImagem` com preset
- `src/pages/AdminDriverForm.tsx` -> usar `uploadImagem` com preset
- `src/hooks/useManageStore.ts` -> usar `uploadImagem` com preset
- `src/hooks/useBusinessImageUpload.tsx` -> usar `uploadImagem` com preset
- `src/hooks/useNews.tsx` -> usar `uploadImagem` com preset

### 3. Simplificar `src/utils/businessImageUpload.ts`

A funcao `uploadBusinessImageFromAsset` ja nao precisara fazer compressao manualmente - basta chamar `uploadImagem` com o preset adequado. Remover imports de `compressImage`/`compressionPresets`/`supportsWebP`.

### 4. Atualizar chamadas diretas de `uploadImagem`

Arquivos que ja chamam `uploadImagem` diretamente sem compressao ganharao compressao automatica adicionando o preset:
- `src/hooks/profile/useAvatarActions.tsx` -> preset `'avatar'`
- `src/hooks/profile/useCoverActions.tsx` -> preset `'cover'`
- `src/pages/CompleteProfile.tsx` -> preset `'avatar'`
- `src/pages/CompleteSellProfile.tsx` -> preset `'avatar'`
- `src/components/admin/AdminAdvertisements.tsx` -> preset `'post'`

### 5. Manter `sellItemImageUpload.ts` separado

Este arquivo usa um fluxo diferente (Edge Function proxy para ImgBB) e nao usa `uploadImagem`. Ele ja faz compressao propria. Nao sera alterado neste escopo.

---

## Resumo das mudancas

| Arquivo | Acao |
|---------|------|
| `src/services/uploadImage.ts` | Adicionar compressao integrada com preset |
| `src/utils/imageUpload.ts` | **REMOVER** |
| `src/utils/businessImageUpload.ts` | Simplificar, usar preset |
| 5 arquivos usando `uploadImageToSupabase` | Migrar para `uploadImagem` |
| 5 arquivos usando `uploadImagem` sem preset | Adicionar preset |

## Detalhes tecnicos

A compressao sera feita reutilizando as funcoes existentes de `src/utils/imageCompression.ts` (que permanece inalterado). A logica de fallback WebP -> JPEG tambem sera integrada. O toast de erro que existia em `imageUpload.ts` nao sera integrado no servico base - cada chamador ja trata seus proprios erros com toast.

