

# PWA Completo - Melhorias e Otimizacoes

## Situacao Atual

O aplicativo ja possui uma configuracao PWA bastante completa:
- Manifest configurado via `vite-plugin-pwa` com nome, icones, cores e orientacao
- Service Worker com Workbox (cache de fontes, imagens, API)
- Meta tags iOS (apple-mobile-web-app-capable, splash screens para todos os iPhones/iPads)
- Prompt de instalacao (`InstallPrompt.tsx`) com suporte Android e iOS
- Pagina dedicada `/install` com instrucoes detalhadas
- Icones em 192x192, 512x512 e maskable ja substituidos pelo novo logo
- `navigateFallbackDenylist` para `/~oauth` (compatibilidade Auth0)

## Melhorias Planejadas

### 1. Adicionar icones em tamanhos intermediarios ao manifest

Atualmente so existem 192x192 e 512x512. Adicionar tamanhos 72x72, 96x96, 128x128, 144x144, 384x384 melhora a compatibilidade com diferentes dispositivos Android e Chrome.

**Arquivo:** `vite.config.ts` (secao `manifest.icons`)

### 2. Melhorar o prompt de instalacao (InstallPrompt.tsx)

- Mostrar o icone real do app (imagem do logo) no prompt em vez de um icone generico do Lucide
- Adicionar botao "Lembrar depois" alem do "X" de fechar (UX mais amigavel)
- Melhorar a animacao de entrada para chamar mais atencao
- Garantir safe-area-bottom para iPhones com notch

**Arquivo:** `src/components/pwa/InstallPrompt.tsx`

### 3. Melhorar a pagina /install

- Usar o icone real do app no hero ao inves do icone generico `Smartphone`
- Adicionar animacoes suaves com framer-motion
- Melhorar visual para ser mais convidativo

**Arquivo:** `src/pages/Install.tsx`

### 4. Adicionar meta tag theme-color dinâmica para modo escuro

Atualmente o `theme-color` e fixo em `#04ABD0`. Adicionar uma segunda meta tag com `media="(prefers-color-scheme: dark)"` para o modo escuro.

**Arquivo:** `index.html`

### 5. Melhorar configuracao do Service Worker

- Aumentar `maximumFileSizeToCacheInBytes` para 5MB (garantir que chunks maiores sejam cacheados)
- Adicionar cache para imagens externas (imgbb, supabase storage)
- Configurar `skipWaiting` para ativar atualizacoes mais rapidamente

**Arquivo:** `vite.config.ts` (secao `workbox`)

## Detalhes Tecnicos

### Alteracao em `vite.config.ts`

```text
manifest.icons:
  Adicionar: 72x72, 96x96, 128x128, 144x144, 384x384
  (todos usando o mesmo arquivo pwa-512x512.png - o browser redimensiona)

workbox:
  maximumFileSizeToCacheInBytes: 5MB
  skipWaiting: true
  clientsClaim: true
  Novo runtimeCaching para imagens do Supabase Storage
```

### Alteracao em `InstallPrompt.tsx`

```text
- Substituir icone generico por <img src="/pwa-192x192.png">
- Adicionar botao "Lembrar depois" que fecha mas mostra novamente em 1 dia
- Manter botao X que fecha por 1 dia (comportamento atual)
```

### Alteracao em `Install.tsx`

```text
- Substituir <Smartphone> por <img src="/pwa-192x192.png"> no hero
- Adicionar animacoes de entrada com framer-motion
```

### Alteracao em `index.html`

```text
Adicionar:
<meta name="theme-color" content="#0a0a0a" media="(prefers-color-scheme: dark)">
```

## Arquivos Modificados

| Arquivo | Tipo de Alteracao |
|---------|-------------------|
| `vite.config.ts` | Icones adicionais no manifest + melhorias no Workbox |
| `src/components/pwa/InstallPrompt.tsx` | UX melhorada com icone real e botao "Lembrar depois" |
| `src/pages/Install.tsx` | Icone real + animacoes |
| `index.html` | Meta tag theme-color para dark mode |

