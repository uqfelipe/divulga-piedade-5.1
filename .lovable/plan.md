

## Melhorar Sitelinks do Google

O Google atualmente mostra apenas "Noticias" e "Essencial" como sitelinks. Para que o Google exiba mais secoes (Comercios, Motoristas, Desapegos, Usuarios, etc.), precisamos adicionar dados estruturados `SiteNavigationElement` no JSON-LD e atualizar o sitemap.

### O que sao Sitelinks?

Os sitelinks sao os links extras que aparecem abaixo do resultado principal no Google. O Google decide quais mostrar com base na estrutura do site e nos dados estruturados. Nao temos controle total, mas podemos influenciar fortemente adicionando as informacoes corretas.

### Mudancas

**1. Adicionar `SiteNavigationElement` no `index.html`**

Dentro do bloco `@graph` do JSON-LD existente, adicionar um array de elementos de navegacao representando todas as secoes principais:

- Comercios (`/businesses`)
- Servicos (`/services`)
- Motoristas (`/drivers`)
- Noticias (`/news`)
- Desapegos (`/sell-items`)
- Essencial (`/essencial`)
- Usuarios (`/users`)
- Horarios de Onibus (`/horarios-onibus`)
- Instalar App (`/install`)

Cada item tera `@type: SiteNavigationElement` com `name`, `url` e `description`.

**2. Atualizar o sitemap.xml**

- Atualizar as datas de `lastmod` para a data atual
- Adicionar URLs faltantes (`/services`, `/horarios-onibus`)
- Ajustar as URLs para corresponder as rotas reais do app (ex: `/businesses` ao inves de `/all-businesses`)

### Detalhes Tecnicos

**Arquivo: `index.html`** - Adicionar ao `@graph` existente:

```text
{
  "@type": "SiteNavigationElement",
  "name": "Comercios",
  "url": "https://divulgapiedade.com/businesses",
  "description": "Encontre comercios locais de Piedade de Caratinga"
},
{
  "@type": "SiteNavigationElement",
  "name": "Servicos",
  "url": "https://divulgapiedade.com/services",
  "description": "Servicos disponiveis em Piedade de Caratinga"
},
{
  "@type": "SiteNavigationElement",
  "name": "Motoristas",
  "url": "https://divulgapiedade.com/drivers",
  "description": "Motoristas e entregadores de Piedade de Caratinga"
},
{
  "@type": "SiteNavigationElement",
  "name": "Noticias",
  "url": "https://divulgapiedade.com/news",
  "description": "Noticias de Piedade de Caratinga"
},
{
  "@type": "SiteNavigationElement",
  "name": "Desapegos",
  "url": "https://divulgapiedade.com/sell-items",
  "description": "Compre e venda itens em Piedade de Caratinga"
},
{
  "@type": "SiteNavigationElement",
  "name": "Essencial",
  "url": "https://divulgapiedade.com/essencial",
  "description": "Informacoes essenciais de Piedade de Caratinga"
},
{
  "@type": "SiteNavigationElement",
  "name": "Usuarios",
  "url": "https://divulgapiedade.com/users",
  "description": "Moradores de Piedade de Caratinga"
},
{
  "@type": "SiteNavigationElement",
  "name": "Horarios de Onibus",
  "url": "https://divulgapiedade.com/horarios-onibus",
  "description": "Horarios de onibus de Piedade de Caratinga"
}
```

**Arquivo: `public/sitemap.xml`** - Corrigir URLs e adicionar rotas faltantes com datas atualizadas.

### Observacao Importante

O Google pode levar de **dias a semanas** para processar essas mudancas e atualizar os sitelinks. Nao e uma mudanca instantanea, mas essas alteracoes dao ao Google todas as informacoes necessarias para mostrar mais secoes.

