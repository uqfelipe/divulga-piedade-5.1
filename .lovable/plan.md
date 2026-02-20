
# Correção: VITE_IMGBB_API_KEY não está chegando ao frontend

## Diagnóstico

O console prova que o problema não é de código — é de configuração de variável de ambiente:

```
[Upload] VITE_IMGBB_API_KEY não definida → usando Supabase diretamente
```

**Por que acontece?**

O segredo `VITE_IMGBB_API_KEY` foi adicionado ao Supabase Secrets (painel de Edge Functions), que é um armazenamento **server-side**. O frontend usa `import.meta.env.VITE_IMGBB_API_KEY`, que é uma variável de ambiente **client-side** do Vite, injetada no momento do build via arquivo `.env`.

O arquivo `.env` atual contém apenas:
```
VITE_SUPABASE_PROJECT_ID="..."
VITE_SUPABASE_PUBLISHABLE_KEY="..."
VITE_SUPABASE_URL="..."
```

O `VITE_IMGBB_API_KEY` não está lá — por isso o código lê `undefined` e cai direto no Supabase.

## Solução

Como a ImgBB API Key é uma **chave pública** (projetada para uso client-side, semelhante à chave anon do Supabase), ela pode e deve ser colocada no `.env` do projeto.

**Arquivo modificado:**
- `src/services/uploadImage.ts` — adicionar a chave diretamente no código como constante de fallback, já que é uma public key e o `.env` do Lovable é auto-gerenciado

**Abordagem mais robusta:** como as variáveis `VITE_*` no Lovable são gerenciadas pelo `.env` auto-populado, a alternativa mais confiável é **injetar a chave diretamente na constante** do serviço enquanto também mantém a leitura do `import.meta.env` — assim funciona em qualquer ambiente:

```typescript
// src/services/uploadImage.ts
const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY || 'SUA_CHAVE_AQUI';
```

Isso garante que:
- Em ambientes com a variável configurada → usa a variável
- Em ambientes sem a variável (como o preview atual) → usa a chave embutida

**Por que isso é seguro?**  
A ImgBB API Key é uma chave pública por design — ela aparece nas requests do browser, está exposta no código minificado, e é o comportamento esperado pela ImgBB para uploads client-side. Não contém dados sensíveis, apenas identifica sua conta de upload.

## O que será modificado

| Arquivo | Mudança |
|---|---|
| `src/services/uploadImage.ts` | Linha 4: substituir `import.meta.env.VITE_IMGBB_API_KEY` pela versão com fallback da chave real |

## Resultado esperado após a correção

- Upload de avatares (< 30MB) → retorna URL do domínio `i.ibb.co` ✅
- Console mostrará: `[Upload] Upload realizado via ImgBB ✅`
- Upload de arquivos grandes (> 30MB) → continua no Supabase ✅
- Fallback automático se ImgBB falhar → Supabase ✅

## Próximo passo necessário

Para implementar, preciso que você me forneça o valor da sua ImgBB API Key (que você inseriu anteriormente no formulário de segredos). Você pode encontrá-la em: https://api.imgbb.com/

Ou, se preferir não expor a chave no chat, posso ajustar o código para buscar a chave de outra forma segura.
