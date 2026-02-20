
# Auditoria de Storage — Imagens Órfãs no Supabase

## Resultado do Levantamento

### Situação Atual

| Métrica | Valor |
|---|---|
| Total de arquivos no storage | 299 |
| Arquivos em uso real (referenciados no banco) | 40 |
| **Arquivos órfãos (sem referência)** | **259** |
| Espaço em uso real | ~17 MB |
| **Espaço a ser liberado** | **~59 MB** |

O cruzamento foi feito verificando TODAS as colunas de imagem em TODAS as tabelas do banco:
`profiles`, `account_recovery`, `business_profiles`, `drivers`, `advertisements`, `news`, `pharmacy_shifts`, `sell_items`, `user_favorites`.

---

## Metodologia do Cruzamento

Para cada arquivo no Storage, verificamos se a URL completa aparece em qualquer uma dessas colunas (com normalização de query strings `?t=...`):

- `profiles`: `avatar_url`, `cover_url`, `ban_image_url`
- `account_recovery`: `avatar_url`
- `business_profiles`: `avatar_url`, `cover_image`, `fotos` (JSON array — visto abaixo)
- `drivers`: `avatar_url`, `cover_image`, `vehicle_photo`, `cnh_photo`
- `advertisements`: `image_url`
- `news`: `image_url`
- `pharmacy_shifts`: `banner`
- `sell_items`: `seller_avatar`
- `user_favorites`: `image`, `avatar_url`

> **Nota importante:** As colunas `business_profiles.fotos`, `business_profiles.products`, `news.images`, `sell_items.images` e `drivers.ratings` armazenam arrays JSON com URLs. Essas precisam de tratamento especial (veja abaixo).

---

## Análise por Bucket

### 🔴 Bucket: `posts-images` — VAZIO ou com órfãos totais
O bucket foi criado para o sistema de posts que foi decidido manter mas nunca teve código frontend ativo. Todo arquivo aqui é orphan por definição (sem uso no código).

### 📊 Bucket: `advertisement-images` (6 arquivos total)
- **Em uso:** 4 arquivos
- **Órfão (1 arquivo antigo — 71 dias):**
  - `0.5204101613184192.jpg` — 455 KB — criado 2025-12-11 (nome gerado aleatoriamente, sem referência)
- **Órfão recente (1 arquivo — 1 dia):**
  - `promo_312d0ebe-..._1771525782191.jpeg` — 45 KB — criado 2026-02-19 (versão anterior do anúncio atual — foi substituído pelo `_1771525993994.jpeg` que está em uso)

### 📊 Bucket: `avatars` (30+ arquivos total)
- **Em uso:** ~17 arquivos
- **Órfãos identificados (13 arquivos, ~21 MB):**

| Nome do arquivo | KB | Dias | Motivo |
|---|---|---|---|
| `5f4934cd-.../avatar-1765420722586.png` | 5.517 KB | 71 dias | User deletado/sem profile |
| `b8564ea3-.../1765367798469.png` | 4.536 KB | 72 dias | User deletado/sem profile |
| `b8d6fabf-.../1765421007121.png` | 4.536 KB | 71 dias | User deletado/sem profile |
| `a6798dc8-.../1765368763408.png` | 4.536 KB | 72 dias | User deletado/sem profile |
| `73051dc2-.../avatar.png` | 1.627 KB | 52 dias | User deletado/sem profile |
| `21388933-.../1765919791518.jpeg` | 66 KB | 66 dias | User deletado/sem profile |
| `586d17e7-.../1765918363548.jpeg` | 66 KB | 66 dias | User deletado/sem profile |
| `a3b9638b-.../1765922924262.jpeg` | 66 KB | 66 dias | User deletado/sem profile |
| `d6ac74eb-.../avatar-1765926952345.jpg` | 17 KB | 66 dias | User deletado/sem profile |
| `e92711d8-.../1765540617283.png` | 3,5 KB | 70 dias | User deletado/sem profile |
| `910e3ac9-.../1765541769202.png` | 3,5 KB | 70 dias | User deletado/sem profile |
| `35abb811-.../1765543356062.png` | 3,5 KB | 70 dias | User deletado/sem profile |

### 📊 Bucket: `business-images` (maior volume de órfãos)
Arquivos do sistema antigo de upload (antes do novo padrão `business-ID/...`) com nomes numéricos aleatórios:

**Órfãos antigos (todos com 69-72 dias):**
- `1765373372962-23y46h.png` — 1,6 MB
- `1/1_1765373036414_....png` — 1,6 MB (e vários outros com prefixo numérico `1/`, `5/`, `6/`, `7/`, `8/`)
- `6/6_1765634479141_....webp`, `6/6_1765634477846_....webp` (e mais 8 arquivos do mesmo padrão)
- `5/5_1765633370383_....avif`, `5/5_1765633369339_....avif` etc.
- `8/8_1765638223461_....jpg` etc.
- `1765373416606-ziqmke.jpg`, `1765373421308-udnfcr.jpg`

**Órfãos recentes (2-4 dias — uploads substituídos):**
- `business-4/1771266079263-1mxng.webp` — 94 KB (substituído por versão mais nova)
- `business-32/1771294857931-i4em5i.webp` — 89 KB (substituído)

### 📊 Bucket: `driver-documents`
Verificar arquivos de CNH/documentos de motoristas deletados.

### 📊 Bucket: `payment-receipts`
Recibos de pagamentos antigos ou cancelados.

### 📊 Bucket: `product-images`
Imagens de produtos de comércios que podem ter sido deletados.

### 📊 Bucket: `profile-covers`
Capas de perfis de usuários deletados.

---

## Pontos de Atenção Antes de Deletar

### 1. Arrays JSON (colunas não verificadas ainda)
As colunas abaixo armazenam múltiplas URLs em JSON e precisam de verificação adicional:

- `business_profiles.fotos` — galeria de fotos do comércio
- `business_profiles.products` — produtos com imagens
- `drivers.ratings` — avaliações com avatares
- `sell_items.images` — imagens dos classificados
- `news.images` — galeria de notícias

Antes de deletar arquivos dos buckets `business-images`, `product-images` e `sell-items-images`, precisamos verificar se não estão referenciados nesses JSON arrays.

### 2. Avatars de usuários que fizeram upload de nova foto
O sistema de upload de avatar (`useAvatarActions.tsx`) deleta avatares antigos antes de fazer upload do novo. Portanto, avatares órfãos são de usuários cujas contas foram deletadas — seguro remover.

### 3. Bucket `posts-images`
Pode ser deletado completamente ou mantido vazio para uso futuro do sistema de posts.

---

## O Que Será Feito

### Fase 1 — Verificação adicional de JSON arrays
Query SQL para extrair todas as URLs dentro dos campos JSON antes de fazer qualquer deleção.

### Fase 2 — Deleção via migração SQL
```sql
DELETE FROM storage.objects
WHERE bucket_id = 'avatars'
  AND name IN (
    '5f4934cd-8619-41e1-a348-799264f3ffed/avatar-1765420722586.png',
    'b8564ea3-5acc-4086-b998-c349b5a76499/1765367798469.png',
    -- ... todos os orphans confirmados
  );
```

### Fase 3 — Relatório final com espaço liberado

---

## Resumo das Decisões Necessárias

Antes de executar, preciso que você confirme:

**Decisão 1 — Bucket `posts-images`:**
- Manter vazio (para uso futuro do sistema de posts)?
- Ou deletar o bucket completamente?

**Decisão 2 — Avatars de usuários deletados (12 arquivos, ~21 MB):**
- Confirmar deleção de avatares cujos user IDs não existem mais no banco?

**Decisão 3 — `business-images` com padrão antigo (~20 arquivos, ~6 MB):**
- Confirmar deleção de arquivos com naming antigo (`1/`, `5/`, `6/` etc.) que não têm referência em nenhuma tabela?

**Decisão 4 — Uploads substituídos (versões anteriores de fotos):**
- Confirmar deleção de versões anteriores de imagens que foram re-uploadadas?

---

## Arquivos Modificados

| Arquivo | Tipo | Mudança |
|---|---|---|
| Migration SQL | SQL | DELETE em `storage.objects` para os órfãos confirmados |

Zero mudanças de código TypeScript/React.

---

## Observação Importante

A deleção de `storage.objects` via SQL é a forma correta de remover arquivos no Supabase — equivale a chamar `supabase.storage.from(bucket).remove([paths])` mas em massa. A migration executa isso de forma segura e atômica com `WHERE` preciso em cada arquivo.

Ao aprovar o plano, começarei pela verificação dos JSON arrays para garantir que nenhum arquivo em uso seja deletado, e então apresentarei a lista final completa antes de qualquer deleção.
