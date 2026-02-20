
# Sistema Inteligente de Upload de Imagens (ImgBB + Supabase Fallback)

## Mapeamento Completo dos Pontos de Upload

Foram identificados **10 pontos de upload** no projeto, divididos em dois grupos:

**Grupo A — Já passam por funções centralizadas (serão atualizados via refatoração do utilitário):**
| # | Arquivo | Bucket | Função atual |
|---|---|---|---|
| 1 | `src/utils/imageUpload.ts` | variável | `uploadImageToSupabase()` ← função central |
| 2 | `src/utils/sellItemImageUpload.ts` | `posts-images` | `uploadSellItemImages()` |
| 3 | `src/utils/businessImageUpload.ts` | `business-images` | `uploadBusinessImageFromAsset()` |

**Chamadores do Grupo A (automaticamente cobertos):**
- `src/hooks/useBusinessImageUpload.tsx` → avatar/capa de loja
- `src/hooks/useManageStore.ts` → produto, logo, capa, galeria de loja
- `src/hooks/useNews.tsx` → imagens/vídeos de notícias
- `src/pages/DriverEditProfile.tsx` → avatar, capa, foto do veículo
- `src/pages/AdminDriverForm.tsx` → avatar, capa, foto do veículo

**Grupo B — Upload direto no Supabase (precisam de refatoração individual):**
| # | Arquivo | Bucket | Descrição |
|---|---|---|---|
| 4 | `src/hooks/profile/useAvatarActions.tsx` | `avatars` | Upload de foto de perfil |
| 5 | `src/hooks/profile/useCoverActions.tsx` | `profile-covers` | Upload de capa de perfil |
| 6 | `src/hooks/auth/useSignupForm.ts` | `avatars` | Avatar no cadastro |
| 7 | `src/pages/CompleteProfile.tsx` | `avatars` | Avatar no completar perfil |
| 8 | `src/pages/CompleteSellProfile.tsx` | `avatars` | Avatar em perfil de vendedor |
| 9 | `src/components/admin/AdminAdvertisements.tsx` | `advertisement-images` | Upload de imagem de anúncio |
| 10 | `src/pages/CreateSellItem.tsx` → via `uploadSellItemImages` | `posts-images` | Imagens de anúncio de venda |

---

## Estratégia de Implementação

A lógica será centralizada em **`src/services/uploadImage.ts`** (novo arquivo). Os dois utilitários existentes (`imageUpload.ts` e `sellItemImageUpload.ts`) serão atualizados para delegar para este serviço central, preservando suas assinaturas externas — zero breaking changes.

Para o Grupo B (uploads diretos), cada arquivo será atualizado para chamar o novo serviço.

A compressão de imagem existente (`imageCompression.ts`) será preservada e aplicada **antes** da decisão de rota (ImgBB ou Supabase), pois já reduz o tamanho dos arquivos.

**Nota sobre a chave da API ImgBB:** A chave é uma variável de ambiente pública do Vite (`VITE_IMGBB_API_KEY`), armazenada diretamente no código/`.env`. Como é uma chave de upload público (análoga à chave `anon` do Supabase), isso é aceitável e seguro. A implementação incluirá um guard que, caso a variável não esteja definida, cai imediatamente para Supabase.

---

## Fluxo de Decisão

```text
File recebido pelo serviço
       │
       ▼
Compressão (imageCompression.ts)
       │
       ▼
tamanho original > 30MB?
  ├─ SIM → Supabase Storage direto
  └─ NÃO → Tenta ImgBB
               ├─ Sucesso → retorna URL ibb.co
               └─ Falha → Supabase Storage (fallback silencioso)
```

---

## Arquivos a Criar/Modificar

### NOVO: `src/services/uploadImage.ts`
Serviço central com:
- `validarImagem(file)` — valida tipo e tamanho máximo (100MB)
- `uploadParaImgBB(file)` — interna, usa `VITE_IMGBB_API_KEY`
- `uploadParaSupabase(file, bucket, userId)` — interna, usa Supabase Storage
- `uploadImagem(file, bucket, userId, preset)` — função pública principal

### ATUALIZADO: `src/utils/imageUpload.ts`
- `uploadImageToSupabase()` passa a usar `uploadImagem()` internamente
- Assinatura pública preservada (sem breaking changes)

### ATUALIZADO: `src/utils/sellItemImageUpload.ts`
- `uploadSellItemImages()` passa a usar `uploadImagem()` internamente
- Assinatura pública preservada

### ATUALIZADO: `src/utils/businessImageUpload.ts`
- `uploadBusinessImageFromAsset()` passa a usar `uploadImagem()` internamente

### ATUALIZADO: `src/hooks/profile/useAvatarActions.tsx`
- Upload direto substituído por `uploadImagem(file, 'avatars', user.id)`

### ATUALIZADO: `src/hooks/profile/useCoverActions.tsx`
- Upload direto substituído por `uploadImagem(file, 'profile-covers', user.id)`

### ATUALIZADO: `src/hooks/auth/useSignupForm.ts`
- Upload direto substituído por `uploadImagem(file, 'avatars', userId)`

### ATUALIZADO: `src/pages/CompleteProfile.tsx`
- Upload direto substituído por `uploadImagem(file, 'avatars', user.id)`

### ATUALIZADO: `src/pages/CompleteSellProfile.tsx`
- Upload direto substituído por `uploadImagem(file, 'avatars', user.id)`

### ATUALIZADO: `src/components/admin/AdminAdvertisements.tsx`
- Upload direto substituído por `uploadImagem(file, 'advertisement-images')`

---

## Sobre a Chave ImgBB

Para a implementação funcionar, você precisará:
1. Criar conta gratuita em **https://imgbb.com**
2. Acessar **https://api.imgbb.com** e gerar sua API Key
3. Adicioná-la ao `.env` como `VITE_IMGBB_API_KEY=sua_chave_aqui`

Após aprovação deste plano, solicitarei a chave via interface segura.

Se a chave não estiver configurada (`undefined`), o serviço cai automaticamente para Supabase — nenhum upload será bloqueado.

---

## Resumo Técnico

| Item | Detalhe |
|---|---|
| Novo arquivo | `src/services/uploadImage.ts` |
| Arquivos modificados | 9 arquivos |
| Breaking changes | Nenhum |
| Fallback automático | Sim (ImgBB → Supabase) |
| Compressão | Mantida (antes da decisão de rota) |
| Validação de tipo | JPG, PNG, GIF, WEBP, SVG, AVIF |
| Limite máximo absoluto | 100MB (Supabase) |
| Limite ImgBB | 30MB |
