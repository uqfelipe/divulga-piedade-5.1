
# Moderação de Conteúdo com IA (Gemini) nos Anúncios

## Objetivo

Antes de publicar um anúncio (`sell_item`), verificar automaticamente se as imagens enviadas e o texto (título + descrição) contêm conteúdo adulto (+18), pornográfico ou impróprio, usando o Gemini via Lovable AI Gateway.

## Fluxo de Moderação

```text
Usuário clica em "Publicar"
  → Frontend faz upload das imagens para o Storage
  → Frontend chama Edge Function `moderate-content`
      → Edge Function envia imagens (URLs) + texto para Gemini
      → Gemini analisa e retorna: { safe: boolean, reason?: string }
  → Se reprovado: bloqueia publicação e exibe motivo ao usuário
  → Se aprovado: prossegue com insert/redirect de pagamento
```

## Arquivos a criar/modificar

### 1. Nova Edge Function: `supabase/functions/moderate-content/index.ts`

Recebe do frontend:
- `imageUrls`: array de URLs públicas das imagens já no Storage
- `title`: título do anúncio
- `description`: descrição do anúncio

Envia para Gemini (`google/gemini-2.5-flash`) via `https://ai.gateway.lovable.dev/v1/chat/completions` com:
- Mensagem de sistema: instruindo o modelo a verificar conteúdo adulto/pornográfico
- Conteúdo: as imagens (via URL) e o texto combinado
- Tool calling para extrair resultado estruturado: `{ safe: boolean, reason: string }`

Retorna:
```json
{ "safe": true }
// ou
{ "safe": false, "reason": "Imagem contém nudez." }
```

### 2. `supabase/config.toml`

Adicionar entrada para a nova função:
```toml
[functions.moderate-content]
verify_jwt = false
```

### 3. `src/pages/CreateSellItem.tsx`

Na função `onSubmit`, após o upload das imagens e antes de qualquer insert ou redirect:

```typescript
// Chamar moderação de conteúdo
const modResponse = await supabase.functions.invoke('moderate-content', {
  body: {
    imageUrls,
    title: data.title,
    description: data.description,
  },
});

if (!modResponse.data?.safe) {
  toast({
    title: "Conteúdo reprovado",
    description: modResponse.data?.reason || "Conteúdo impróprio detectado.",
    variant: "destructive",
  });
  setIsSubmitting(false);
  return;
}
```

O usuário verá um estado de carregamento com "Verificando conteúdo..." durante a análise, e a imagem fica retida no Storage (ou pode ser deletada se reprovada).

## Detalhes Técnicos da Edge Function

O prompt do sistema instrui o Gemini a:
1. Analisar as imagens recebidas como URLs para detectar nudez, pornografia, ou conteúdo sexual explícito
2. Analisar o texto para detectar linguagem sexual explícita, termos proibidos (+18)
3. Retornar via tool calling um objeto `{ safe: boolean, reason: string }`

O modelo recebe as imagens como `image_url` dentro do array `content` da mensagem (multimodal).

### Exemplo do payload para Gemini:
```json
{
  "model": "google/gemini-2.5-flash",
  "messages": [
    { "role": "system", "content": "Você é um moderador de conteúdo..." },
    { "role": "user", "content": [
      { "type": "text", "text": "Título: ...\nDescrição: ..." },
      { "type": "image_url", "image_url": { "url": "https://..." } }
    ]}
  ],
  "tools": [{ "type": "function", "function": { "name": "moderate_result", ... }}],
  "tool_choice": { "type": "function", "function": { "name": "moderate_result" }}
}
```

## Experiência do Usuário

- Durante a análise: botão de publicar mostra "Verificando conteúdo..." (spinner)
- Se aprovado: fluxo normal continua sem interrupção visível
- Se reprovado: toast de erro vermelho com o motivo específico detectado pela IA
- Imagens já enviadas ao Storage são deletadas caso o conteúdo seja reprovado (evitar acúmulo de arquivos proibidos)

## Resumo dos Arquivos

| Arquivo | Ação |
|---|---|
| `supabase/functions/moderate-content/index.ts` | Criar (nova edge function) |
| `supabase/config.toml` | Editar (adicionar entrada da função) |
| `src/pages/CreateSellItem.tsx` | Editar (chamar moderação antes de publicar) |
