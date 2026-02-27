
# Trocar todos os icones do aplicativo pelo novo icone

## Resumo

O novo icone PNG enviado (`rounded-in-photoretrica_3-2.png`) sera copiado para substituir todos os icones do aplicativo: favicon, PWA icons (192x192, 512x512), apple-touch-icon e icone maskable.

## Arquivos a copiar

O arquivo enviado sera copiado para as seguintes localizacoes no diretorio `public/`:

| Destino | Uso |
|---------|-----|
| `public/favicon.png` | Favicon do navegador |
| `public/apple-touch-icon.png` | Icone iOS home screen |
| `public/pwa-192x192.png` | Icone PWA 192x192 (usado para todos os tamanhos menores no manifest) |
| `public/pwa-512x512.png` | Icone PWA 512x512 (splash screens iOS e manifest) |
| `public/pwa-maskable-512x512.png` | Icone maskable para Android (adaptive icons) |

## Arquivos de codigo que ja referenciam os icones (nenhuma alteracao necessaria)

Os seguintes arquivos ja referenciam os caminhos acima e continuarao funcionando automaticamente apos a troca dos arquivos:

- `index.html` - favicon, apple-touch-icon, splash screens
- `vite.config.ts` - manifest PWA com todos os tamanhos de icone
- `src/components/pwa/InstallPrompt.tsx` - imagem no modal iOS
- `src/pages/Install.tsx` - pagina de instalacao
- `src/components/businesses/BusinessJsonLd.tsx` - schema.org logo
- `src/components/news/NewsJsonLd.tsx` - schema.org logo

## Detalhes tecnicos

- O mesmo arquivo PNG sera usado em todos os 5 destinos. Navegadores e sistemas operacionais redimensionam automaticamente
- Nao e necessario alterar nenhum codigo, apenas substituir os arquivos de imagem
- O icone maskable usara o mesmo arquivo; idealmente teria padding extra para a "safe zone", mas funcionara corretamente
