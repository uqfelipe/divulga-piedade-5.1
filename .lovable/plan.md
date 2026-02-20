
# Upload de Imagens via ImgBB (< 32MB) com fallback para Supabase Storage

## Contexto

O projeto usa dois utilitários principais de upload:
1. `src/utils/imageUpload.ts` — `uploadImageToSupabase()` — usado em quase tudo (perfil, loja, notícias, motoristas)
2. `src/utils/sellItemImageUpload.ts` — `uploadSellItemImages()` — usado especificamente nos anúncios

Ambos fazem upload direto para o Supabase Storage. A proposta é: **antes do upload, verificar o tamanho do arquivo original. Se for menor que 32MB, usar a API ImgBB; se for maior, manter o Supabase Storage**.

## Sobre a API ImgBB

A ImgBB é um serviço gratuito de hospedagem de imagens. Ela retorna uma URL pública permanente e estável após o upload. O limite da API é 32MB por imagem.

- Endpoint: `https://api.imgbb.com/1/upload`
- Autenticação: `?key=SUA_CHAVE_API`
- Body: `FormData` com campo `image` (base64 ou binário)
- Resposta: `{ data: { url: "https://i.ibb.co/..." } }`

**Será necessário fornecer uma chave de API ImgBB**, disponível em: https://api.imgbb.com/ (login gratuito).

## Estratégia

A lógica de decisão ficará centralizada em `src/utils/imageUpload.ts`, como uma função auxiliar interna:

```
uploadWithImgBB(file) ← se file.size < 32MB
uploadToSupabase(file, bucket, ...) ← se file.size >= 32MB
```

A função pública `uploadImageToSupabase` manterá a mesma assinatura — **zero mudanças** em todos os chamadores (hooks, páginas, componentes).

## Fluxo de Upload

```
arquivo recebido
     │
     ├─ tamanho < 32MB? ──► comprime ──► ImgBB API ──► retorna URL pública ibb.co
     │
     └─ tamanho >= 32MB? ─► comprime ──► Supabase Storage ──► retorna URL pública
```

## Arquivos Modificados

| Arquivo | Mudança |
|---|---|
| `src/utils/imageUpload.ts` | Adicionar `uploadToImgBB()` interno + condicional de 32MB na `uploadImageToSupabase` |
| `src/utils/sellItemImageUpload.ts` | Mesma lógica de roteamento por tamanho |

## Detalhes Técnicos

### `uploadToImgBB(file: File): Promise<string>`

```typescript
const IMGBB_LIMIT_BYTES = 32 * 1024 * 1024; // 32MB

const uploadToImgBB = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('image', file);
  
  const res = await fetch(
    `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
    { method: 'POST', body: formData }
  );
  
  if (!res.ok) throw new Error('ImgBB upload falhou');
  
  const json = await res.json();
  return json.data.url; // URL pública permanente
};
```

A chave da API ImgBB será armazenada como variável de ambiente pública no frontend (`VITE_IMGBB_API_KEY`), pois é uma chave de upload público — análoga à chave anon do Supabase.

### `uploadImageToSupabase` atualizado

```typescript
export const uploadImageToSupabase = async (file, bucket, userId, preset) => {
  // 1. Comprimir
  const processedFile = await compressImage(file, ...);
  
  // 2. Decidir destino pelo tamanho do arquivo ORIGINAL (antes da compressão)
  if (file.size < IMGBB_LIMIT_BYTES) {
    return await uploadToImgBB(processedFile);
  }
  
  // 3. Fallback: Supabase Storage para arquivos >= 32MB
  return await uploadToSupabaseStorage(processedFile, bucket, userId);
};
```

> Nota: a comparação usa `file.size` (original), pois a compressão já reduzirá o tamanho. Se o original tem menos de 32MB, com certeza caberá no ImgBB.

## O que preciso de você

Para prosseguir, precisarei da **chave de API ImgBB**. Após a aprovação, solicitarei a chave antes de implementar.

## Zero Breaking Changes

Todos os chamadores existentes (`useManageStore`, `useBusinessImageUpload`, `useAvatarActions`, `useNews`, `DriverEditProfile`, `AdminDriverForm`, `CreateSellItem`, etc.) continuarão funcionando **sem nenhuma alteração** — apenas o comportamento interno muda.
