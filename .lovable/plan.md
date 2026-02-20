
# Correção: Imagem de Evidência Errada no Banimento

## Diagnóstico Preciso

**Linha do problema:** `supabase/functions/moderate-content/index.ts`, linha 177

```typescript
// PROBLEMA: sempre pega a primeira imagem, independente de qual foi reprovada
const banImageUrl = Array.isArray(imageUrls) && imageUrls.length > 0 ? imageUrls[0] : null;
```

Quando o usuário envia 5 imagens, a IA analisa todas juntas em uma única chamada e retorna apenas `{ safe: false, reason: "..." }`. Não há nenhuma informação sobre qual das 5 imagens foi a problemática. O código então simplesmente pega `imageUrls[0]` — sempre a primeira — o que causou o bug: a imagem da capa "Felipe Bolfin" (provavelmente a primeira da lista) foi exibida como evidência, quando a imagem imprópria era outra.

## Solução

Adicionar um campo `image_index` no schema da função `moderate_result` que a IA retorna. Esse campo indica qual imagem (por índice, começando em 0) foi a problemática. O código então usa esse índice para salvar a URL correta.

### Schema atual da função:
```json
{
  "safe": boolean,
  "reason": string
}
```

### Schema corrigido:
```json
{
  "safe": boolean,
  "reason": string,
  "image_index": number  // índice da imagem problemática (0-based), -1 se for texto
}
```

## Arquivo Modificado

**`supabase/functions/moderate-content/index.ts`** — 3 alterações:

1. **Adicionar `image_index` ao prompt do sistema** — instruir a IA a identificar qual imagem é problemática e retornar seu índice.

2. **Adicionar `image_index` ao schema da função `moderate_result`** — campo opcional do tipo `number`, com descrição clara.

3. **Usar `image_index` para salvar a URL correta** — substituir a linha 177:

```typescript
// ANTES (sempre pega a primeira):
const banImageUrl = Array.isArray(imageUrls) && imageUrls.length > 0 ? imageUrls[0] : null;

// DEPOIS (usa o índice retornado pela IA):
const imageIndex = typeof result.image_index === 'number' && result.image_index >= 0
  ? result.image_index
  : 0; // fallback para primeira se não informado
const banImageUrl = Array.isArray(imageUrls) && imageUrls.length > imageIndex
  ? imageUrls[imageIndex]
  : (imageUrls?.[0] ?? null);
```

## Resultado Esperado

- A IA retorna `image_index: 3` (por exemplo, a 4ª imagem foi problemática)
- O sistema salva `imageUrls[3]` como `ban_image_url`
- A página `/banido` exibe a imagem correta — o conteúdo que realmente causou o banimento
- O painel admin também mostra a evidência correta

## Resumo Técnico

| Item | Detalhe |
|---|---|
| Arquivo modificado | `supabase/functions/moderate-content/index.ts` |
| Tipo de mudança | Adicionar campo `image_index` no schema da IA + usar na lógica de banimento |
| Breaking changes | Nenhum — `image_index` é opcional, tem fallback para `imageUrls[0]` |
| Deploy necessário | Sim — Edge Function precisa ser redeploy após a mudança |
