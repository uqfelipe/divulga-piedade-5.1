
# Trocar Favicon e Icones do Aplicativo

## O que sera feito

Substituir o icone atual do aplicativo pelo novo logo (o "D" azul com pin de localizacao) em todos os lugares do sistema.

## Arquivos de icone a substituir (copiar a imagem para cada um)

| Arquivo | Uso |
|---------|-----|
| `public/favicon.png` | Favicon do navegador (aba do browser) |
| `public/apple-touch-icon.png` | Icone para iOS (adicionar a tela inicial) |
| `public/pwa-192x192.png` | Icone PWA 192x192 (manifest) |
| `public/pwa-512x512.png` | Icone PWA 512x512 (manifest + splash screens iOS) |
| `public/pwa-maskable-512x512.png` | Icone PWA maskable (Android adaptive icon) |

Todos esses arquivos serao substituidos pela imagem enviada (`user-uploads://rounded-in-photoretrica_2.png`).

## Nenhuma alteracao de codigo necessaria

Os nomes dos arquivos permanecem os mesmos, entao todas as referencias ja existentes no codigo continuam funcionando automaticamente:
- `index.html` (favicon, apple-touch-icon, splash screens)
- `vite.config.ts` (manifest PWA)
- `InstallPrompt.tsx` (icone no prompt de instalacao)
- `NewsJsonLd.tsx` e `BusinessJsonLd.tsx` (logo no JSON-LD)
- `Maintenance.tsx` (usa `background-divulga-caratinga.webp`, que e o banner -- nao o icone)

## Detalhes tecnicos

- A imagem sera copiada diretamente para os 5 caminhos no `public/`
- Como a imagem original e grande (1080x1080 aprox.), ela funcionara bem em todos os tamanhos
- O navegador e o PWA farao o redimensionamento automatico conforme necessario
- Apos a substituicao, o cache do service worker precisara ser atualizado (acontece automaticamente com `autoUpdate`)
