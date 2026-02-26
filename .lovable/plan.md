

# Renomear "Divulga Piedade" para "Divulga Caratinga" e dominio para "divulgacaratinga.com"

## Resumo

Substituicao global do nome do app e dominio em ~30 arquivos. As mudancas sao puramente textuais (find-and-replace) sem alteracao de logica.

## Regras de substituicao

| De | Para |
|----|------|
| `Divulga Piedade` | `Divulga Caratinga` |
| `divulgapiedade.com` | `divulgacaratinga.com` |
| `divulgapiedade` (em identificadores, emails, IDs) | `divulgacaratinga` |
| `divulga-piedade` (em nomes de DB, etc.) | `divulga-caratinga` |
| `DivulgaPiedade` (PascalCase, iOS scheme) | `DivulgaCaratinga` |
| `divulgaPiedade` (camelCase em Tailwind/CSS) | `divulgaCaratinga` |
| `com.divulgapiedade.app` | `com.divulgacaratinga.app` |
| `divulga piedade` (lowercase em keywords) | `divulga caratinga` |

**Nota importante**: "Piedade de Caratinga" como nome de cidade NAO sera alterado -- e um nome geografico real e deve permanecer intacto.

## Arquivos a modificar (por categoria)

### 1. Configuracao e metadados raiz
- **`index.html`** -- title, meta tags, OG tags, Twitter cards, Schema.org JSON-LD (~50 ocorrencias de `divulgapiedade`/`Divulga Piedade`)
- **`package.json`** -- sem ocorrencia direta (nome ja e `vite_react_shadcn_ts`)
- **`capacitor.config.json`** -- `appId`, `appName`, `server.url`, `ios.scheme`
- **`vite.config.ts`** -- manifest PWA (`name`, `short_name`, `description`, `label`)
- **`public/robots.txt`** -- comentarios e URL do sitemap
- **`public/sitemap.xml`** -- todas as URLs `divulgapiedade.com`
- **`.env`** -- `VITE_AUTH0_DOMAIN` (fallback; o valor real vem do Auth0, manter como esta a menos que o tenant Auth0 tambem mude)

### 2. SEO e JSON-LD
- **`src/hooks/useSEO.tsx`** -- `BASE_URL`, `DEFAULT_TITLE`, `DEFAULT_DESCRIPTION`, `DEFAULT_KEYWORDS`, `og:site_name`, titulo dinamico
- **`src/components/news/NewsJsonLd.tsx`** -- URLs, nomes da organizacao/publisher
- **`src/components/businesses/BusinessJsonLd.tsx`** -- URLs e nomes

### 3. Pages (UI visivel)
- **`src/pages/Login.tsx`** -- titulo "Divulga Piedade", texto "comunidade de Piedade" -> "comunidade de Caratinga"
- **`src/pages/ResetPassword.tsx`** -- titulo
- **`src/pages/Install.tsx`** -- textos do PWA install
- **`src/pages/Banned.tsx`** -- email `suporte@divulgapiedade.com`
- **`src/pages/TermsOfUse.tsx`** -- todas as mencoes ao nome do app
- **`src/pages/PrivacyPolicy.tsx`** -- mencoes ao nome do app
- **`src/pages/Index.tsx`** -- SEO description/keywords
- **`src/pages/News.tsx`** -- SEO description/keywords
- **`src/pages/SellItems.tsx`** -- SEO keywords
- **`src/pages/AllDrivers.tsx`** -- SEO description/keywords
- **`src/pages/BusinessProfile.tsx`** -- Header title
- **`src/pages/NewsDetail.tsx`** -- classes CSS `divulgaPiedade-*`
- **`src/pages/EditNews.tsx`** -- classes CSS `divulgaPiedade-*`
- **`src/pages/Maintenance.tsx`** -- titulo/descricao
- **`src/pages/Essencial.tsx`** -- verificar SEO

### 4. Components
- **`src/components/Header.tsx`** -- titulo padrao "Divulga Piedade"
- **`src/components/pwa/InstallPrompt.tsx`** -- alt text e titulo
- **`src/components/manage-store/ManageStoreInfo.tsx`** -- URL de copia e label
- **`src/components/manage-store/CreateStoreForm.tsx`** -- texto descritivo
- **`src/components/sellItems/SellItemCard.tsx`** -- mensagens WhatsApp e aviso de seguranca

### 5. Tailwind / CSS
- **`tailwind.config.ts`** -- rename key `divulgaPiedade` para `divulgaCaratinga`
- **`src/tailwind.config.lov.json`** -- mesmo rename (arquivo gerado automaticamente, mas precisa ser consistente)
- **Todos os arquivos que usam classes `text-divulgaPiedade-*`** -- atualizar para `text-divulgaCaratinga-*` (`NewsDetail.tsx`, `EditNews.tsx`, e possivelmente outros)

### 6. Edge Functions (Supabase)
- **`supabase/functions/auth0-bridge/index.ts`** -- fallback domain Auth0, email gerado `@noemail.divulgapiedade.app`
- **`supabase/functions/create-verified-payment/index.ts`** -- descricao do pagamento

### 7. Utils / Hooks
- **`src/utils/offlineActions.ts`** -- nome do IndexedDB `divulga-piedade-offline`

### 8. Documentacao
- **`README.md`** -- sem mencao direta ao nome do app (ok)
- **`public/BingSiteAuth.xml`** -- sem mencao (ok)
- **`supabase/config.toml`** -- sem mencao (ok)

## Detalhes tecnicos

### Tailwind CSS rename
A key `divulgaPiedade` no `tailwind.config.ts` gera classes como `text-divulgaPiedade-text-secondary`. Ao renomear para `divulgaCaratinga`, todas as classes CSS que referenciam esse prefixo precisam ser atualizadas simultaneamente para evitar quebra visual.

### Auth0 domain
O fallback `divulgapiedade.us.auth0.com` no `auth0-bridge` e um valor hardcoded. Se o tenant Auth0 nao for renomeado, esse valor deve permanecer como esta (e um identificador externo, nao um dominio do app). O mesmo vale para `VITE_AUTH0_DOMAIN` no `.env`. Vou manter esses valores Auth0 inalterados para nao quebrar a autenticacao.

### IndexedDB
O rename de `divulga-piedade-offline` para `divulga-caratinga-offline` criara um novo banco local nos dispositivos dos usuarios. Dados offline pendentes no banco antigo serao perdidos (risco minimo).

### Email gerado no auth0-bridge
`@noemail.divulgapiedade.app` -> `@noemail.divulgacaratinga.app`. Usuarios existentes com esse email gerado continuarao funcionando pois o match e feito por `auth0_sub`, nao por email.

### Capacitor / App nativo
O `appId` muda de `com.divulgapiedade.app` para `com.divulgacaratinga.app`. Isso requer rebuild do app nativo e pode ser tratado como um novo app nas lojas.

## Sequencia de implementacao

1. Atualizar `tailwind.config.ts` (rename key `divulgaPiedade` -> `divulgaCaratinga`)
2. Atualizar todos os arquivos `.tsx`/`.ts` com classes CSS e textos
3. Atualizar `index.html` (meta tags, JSON-LD)
4. Atualizar arquivos de config (`capacitor.config.json`, `vite.config.ts`)
5. Atualizar `public/robots.txt` e `public/sitemap.xml`
6. Atualizar edge functions
7. Atualizar `src/utils/offlineActions.ts`
8. Deploy das edge functions atualizadas

## O que NAO sera alterado

- `VITE_AUTH0_DOMAIN` no `.env` (configuracao externa do Auth0)
- Fallback `divulgapiedade.us.auth0.com` no auth0-bridge (tenant externo)
- Nome geografico "Piedade de Caratinga" (nome real da cidade)
- Arquivos binarios (imagens PNG, OGG, MP3, etc.)
- IDs de projeto Supabase

