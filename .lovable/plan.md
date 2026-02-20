
# Upload de Imagens de Anúncios via ImgBB (Edge Function)

## Diagnóstico do Problema Atual

`VITE_IMGBB_API_KEY` foi configurado como Supabase Secret (server-side), mas `import.meta.env.VITE_IMGBB_API_KEY` é uma variável client-side do Vite, injetada apenas em build time via `.env`. Os dois sistemas são completamente separados — o frontend nunca vê o valor do Secret.

**Resultado:** O console sempre exibe `[Upload] VITE_IMGBB_API_KEY não definida → usando Supabase diretamente`.

## Solução: Edge Function Proxy para ImgBB

Em vez de expor a chave no frontend, criaremos uma Edge Function que recebe o arquivo do browser, faz o upload para o ImgBB no servidor (onde o Secret está disponível) e retorna a URL. Isso é mais seguro e funciona corretamente.

O escopo é restrito: **apenas imagens de anúncios de venda** (`/sell-items`) passarão pelo ImgBB. Todos os outros uploads (avatares, capas, fotos de negócios, etc.) continuam no Supabase Storage, como estão hoje.

## Fluxo de Dados

```text
Usuário seleciona imagem no /sell-items
          │
          ▼
  Compressão local (imageCompression.ts)
          │
          ▼
  POST /functions/v1/imgbb-upload
  (multipart/form-data com o arquivo)
          │
          ▼
  Edge Function lê Deno.env.get("VITE_IMGBB_API_KEY")
  e faz POST para api.imgbb.com
          │
    ┌─────┴─────┐
  Sucesso     Falha
    │             │
    ▼             ▼
  URL i.ibb.co  Supabase Storage (fallback)
  retornada     retornada
```

## Arquivos a Criar/Modificar

### NOVO: `supabase/functions/imgbb-upload/index.ts`
Edge Function que:
- Aceita `POST` com `multipart/form-data` contendo o arquivo
- Requer autenticação (verifica JWT do usuário)
- Faz upload para `https://api.imgbb.com/1/upload?key=VITE_IMGBB_API_KEY`
- Retorna `{ url, success: true }` em caso de sucesso
- Retorna `{ success: false, error }` em caso de falha (para o frontend fazer fallback para Supabase)

### MODIFICADO: `src/utils/sellItemImageUpload.ts`
Substituir a chamada direta a `uploadImagem()` por uma nova função que:
1. Tenta fazer upload via a nova Edge Function `/imgbb-upload`
2. Se a Edge Function retornar sucesso → usa URL do ImgBB
3. Se falhar → cai para Supabase Storage como fallback

### SEM MUDANÇAS (fora do escopo)
Todos os outros uploads do projeto (`useAvatarActions`, `useCoverActions`, `businessImageUpload`, etc.) continuam usando Supabase Storage diretamente, sem alteração.

## Sobre a Autenticação na Edge Function

A Edge Function verifica o JWT do usuário via `Authorization: Bearer <token>` (enviado automaticamente pelo cliente Supabase). Usuários não autenticados recebem erro 401. Isso garante que apenas usuários logados possam fazer upload via ImgBB.

## Resumo Técnico

| Item | Detalhe |
|---|---|
| Novo arquivo | `supabase/functions/imgbb-upload/index.ts` |
| Arquivos modificados | `src/utils/sellItemImageUpload.ts` |
| Chave ImgBB | Lida de `Deno.env.get("VITE_IMGBB_API_KEY")` (já configurado nos Secrets) |
| Escopo | Apenas imagens de anúncios de venda (`/sell-items`) |
| Fallback | Supabase Storage `posts-images` se ImgBB falhar |
| Autenticação | JWT obrigatório na Edge Function |
| Breaking changes | Nenhum |
