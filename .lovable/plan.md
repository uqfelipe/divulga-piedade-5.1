
# Corrigir 404 dos Preloads de Fontes Playfair Display

## Diagnóstico Confirmado

Dois erros 404 são gerados ao carregar a página:

```
Failed to load resource: 404
  https://fonts.gstatic.com/s/playfairdisplay/v37/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKdFvXDXbtXK-F2qC0s.woff2
  https://fonts.gstatic.com/s/playfairdisplay/v37/nuFiD-vYSZviVYUb_rj3ij__anPXDTnCjmHKM4nYO7KN_qiTXtXA3w.woff2
```

Causa: as linhas 28–29 do `index.html` contêm `<link rel="preload">` apontando para arquivos `.woff2` da versão `v37` do Playfair Display. O Google Fonts atualizou a fonte para `v40` e os hashes dos arquivos mudaram. A versão `v37` simplesmente não existe mais no CDN.

## Por Que Os Preloads São Arriscados

O preload manual de `.woff2` hardcoded exige que o hash do arquivo seja mantido em sincronismo com o Google Fonts CDN — que pode mudar a qualquer momento sem aviso. O próprio comentário no CSS já diz: "Fonts are loaded from index.html with display=swap for performance". A tag `<link href="fonts.googleapis.com/css2?family=Playfair+Display...">` presente na linha 32 já cuida do carregamento correto e sempre resolve para a versão atual.

## Solução

Remover as duas linhas de `<link rel="preload">` hardcoded (linhas 28–29). O carregamento da fonte continua funcionando normalmente pela tag `<link>` do Google Fonts já existente na linha 32, que usa `media="print" onload="this.media='all'"` — técnica equivalente de carregamento assíncrono com fallback `<noscript>`.

Se for desejável manter o preload para otimização de LCP, as URLs corretas da versão `v40` (latin) obtidas diretamente do Google Fonts são:

- `https://fonts.gstatic.com/s/playfairdisplay/v40/nuFiD-vYSZviVYUb_rj3ij__anPXDTzYgA.woff2` (latin, pesos regulares)

Porém, manter URLs hardcoded é frágil por natureza. A abordagem mais robusta e recomendada é simplesmente remover os preloads manuais.

## Mudança no Arquivo

**Arquivo: `index.html`**

Remover as linhas 28–29:

```html
<!-- REMOVER ESTAS DUAS LINHAS: -->
<link rel="preload" href="https://fonts.gstatic.com/s/playfairdisplay/v37/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKdFvXDXbtXK-F2qC0s.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="https://fonts.gstatic.com/s/playfairdisplay/v37/nuFiD-vYSZviVYUb_rj3ij__anPXDTnCjmHKM4nYO7KN_qiTXtXA3w.woff2" as="font" type="font/woff2" crossorigin />
```

O comentário "Critical Font Preload" na linha 27 também será removido, pois fica órfão.

A tag de carregamento da fonte na linha 32 é mantida intacta:

```html
<!-- MANTER: carregamento correto via Google Fonts API -->
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" media="print" onload="this.media='all'" />
<noscript><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" /></noscript>
```

## Resultado Esperado

- 0 erros 404 no console relacionados a fontes
- A fonte Playfair Display continua carregando normalmente via Google Fonts
- Sem regressão visual — a fonte é usada apenas para o logo/título da plataforma

## Arquivo Modificado

| Arquivo | Mudança |
|---|---|
| `index.html` | Remover 3 linhas: comentário "Critical Font Preload" + 2 tags `<link rel="preload">` com URLs v37 quebradas |
