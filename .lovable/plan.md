
# Corrigir indexacao das paginas no Google

## Problemas identificados

### 1. URLs do Sitemap NAO correspondem as rotas reais (CRITICO)
O `sitemap.xml` envia ao Google URLs que nao existem no aplicativo:

```text
Sitemap               →  Rota real
/all-businesses       →  /businesses
/all-services         →  /services
/all-drivers          →  /drivers/all
/all-users            →  /users
/instalar             →  /install
/privacy-policy       →  /politica-de-privacidade
/terms-of-use         →  /termos-de-uso
```

O Google tenta acessar essas URLs, recebe a SPA, mas o React redireciona ou mostra 404, resultando em "soft 404" ou "pagina nao indexada".

### 2. URL canonica fixa na homepage (CRITICO)
O `index.html` tem `<link rel="canonical" href="https://divulgacaratinga.com/">` hardcoded. Embora o `useSEO` atualize o canonical via JS, nenhuma pagina passa a prop `url`, entao o canonical nunca e atualizado. O Google ve TODAS as paginas como duplicatas da homepage.

### 3. Conflito robots.txt vs sitemap
O `robots.txt` bloqueia `/favorites` e `/notifications`, mas o `sitemap.xml` inclui essas URLs. Isso confunde o Google.

### 4. Sitemap estatico - sem conteudo dinamico
O sitemap nao inclui paginas individuais de noticias (`/n/slug`), comercios (`/c/slug`), perfis de usuarios (`/u/username`), ou motoristas. Essas paginas nunca serao descobertas pelo Google.

### 5. Conteudo SEO estatico no index.html desatualizado
Os links no bloco `display:none` apontam para `/all-businesses`, `/all-services`, etc., que nao correspondem as rotas reais.

---

## Plano de correcao

### 1. Corrigir `public/sitemap.xml`
Atualizar todas as URLs para corresponder as rotas reais:
- `/all-businesses` → `/businesses`
- `/all-services` → `/services`
- `/all-drivers` → `/drivers/all`
- `/all-users` → `/users`
- `/instalar` → `/install`
- `/privacy-policy` → `/politica-de-privacidade`
- `/terms-of-use` → `/termos-de-uso`
- Remover `/favorites` e `/notifications` (bloqueados no robots.txt)
- Adicionar `/horarios-onibus` e `/about`

### 2. Adicionar prop `url` em todas as chamadas `useSEO`
Cada pagina precisa passar sua URL para que o canonical seja atualizado:
- `Index.tsx`: `url: '/'`
- `AllBusinesses.tsx`: `url: '/businesses'`
- `AllServices.tsx`: `url: '/services'`
- `AllDrivers.tsx`: `url: '/drivers/all'`
- `AllUsers.tsx`: `url: '/users'`
- `News.tsx`: `url: '/news'`
- `SellItems.tsx`: `url: '/sell-items'`
- `Essencial.tsx`: `url: '/essencial'`
- `BusSchedules.tsx`: `url: '/horarios-onibus'`
- `About.tsx`: `url: '/about'`
- `NewsDetail.tsx`: `url: '/n/${slug}'` (dinamico)
- `BusinessProfile.tsx`: adicionar useSEO com `url: '/c/${slug}'`

### 3. Corrigir links SEO estaticos no `index.html`
Atualizar os links no bloco `display:none` e no `noscript`:
- `/all-businesses` → `/businesses`
- `/all-services` → `/services`
- `/all-users` → `/users`
- `/all-drivers` → `/drivers/all`

### 4. Corrigir `public/robots.txt`
- Remover `/favorites` e `/notifications` das regras Disallow (ja que sao protegidas por login, o Google nao consegue acessar de qualquer forma)
- Atualizar paths bloqueados para corresponder as rotas reais

### 5. Criar edge function `generate-sitemap` para sitemap dinamico
Criar uma edge function que gera o sitemap automaticamente com:
- Todas as paginas estaticas com URLs corretas
- Noticias ativas (buscando do banco: `/n/{slug}`)
- Comercios ativos (`/c/{slug}`)
- Perfis de usuarios publicos (`/u/{username}`)
- Motoristas ativos (`/driver/{id}`)

Isso permite que o Google descubra todo o conteudo dinamico do site.

### 6. Atualizar `vercel.json` para rotear `/sitemap.xml` para a edge function
Adicionar um rewrite para que `/sitemap.xml` seja servido pela edge function em vez do arquivo estatico.

---

## Arquivos a modificar
1. `public/sitemap.xml` - corrigir URLs
2. `public/robots.txt` - remover conflitos
3. `index.html` - corrigir links estaticos
4. `src/pages/AllBusinesses.tsx` - adicionar `url` ao useSEO
5. `src/pages/AllServices.tsx` - adicionar `url` ao useSEO
6. `src/pages/AllDrivers.tsx` - adicionar `url` ao useSEO
7. `src/pages/AllUsers.tsx` - adicionar `url` ao useSEO
8. `src/pages/News.tsx` - adicionar `url` ao useSEO
9. `src/pages/SellItems.tsx` - adicionar `url` ao useSEO
10. `src/pages/Essencial.tsx` - adicionar `url` ao useSEO
11. `src/pages/BusSchedules.tsx` - adicionar `url` ao useSEO
12. `src/pages/About.tsx` - adicionar `url` ao useSEO
13. `src/pages/Index.tsx` - adicionar `url` ao useSEO
14. `src/pages/NewsDetail.tsx` - adicionar useSEO com url dinamica
15. `src/pages/BusinessProfile.tsx` - adicionar useSEO com url dinamica
16. `supabase/functions/generate-sitemap/index.ts` - criar edge function para sitemap dinamico (novo)
