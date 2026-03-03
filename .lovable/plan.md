

# Adicionar metatag de verificacao do Google Search Console

## O que sera feito
Adicionar a metatag `google-site-verification` no `<head>` do `index.html`, logo apos as metatags de geolocalizacao existentes.

## Alteracao

**Arquivo: `index.html`** (linha 16)

Adicionar apos a tag `<meta name="ICBM">`:

```html
<meta name="google-site-verification" content="-2QXD5wAyLqD-8OhtKTNuPSd0YCBgOh0iQGqkH93HYY" />
```

Isso permitira que o Google Search Console verifique a propriedade do site por meio dessa segunda metatag, complementando a verificacao ja existente via arquivo HTML (`public/google1ca3cb1df03adc44.html`).

