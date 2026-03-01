
# Corrigir flash de conteudo estatico ao atualizar (F5)

## Problema
Ao dar F5, o conteudo HTML estatico de SEO dentro do `<div id="root">` aparece brevemente antes do React montar, mostrando a lista de links "Comercios Locais", "Todos os Servicos", etc.

## Solucao
Modificar o `index.html` para:

1. **Esconder o conteudo SEO visualmente** -- adicionar `style="display:none"` no container de conteudo estatico. Crawlers do Google ainda leem conteudo com `display:none`, entao o SEO nao sera afetado.

2. **Adicionar um loading visual inline** -- um spinner puro CSS centralizado com a cor da marca (#04ABD0) que aparece instantaneamente enquanto o React carrega, substituindo a tela branca/flash.

### Mudancas no arquivo `index.html`

- Envolver o conteudo estatico de SEO (titulo, descricao, lista de links) em uma div com `style="display:none"` para que fique invisivel ao usuario mas acessivel a crawlers
- Adicionar antes dele um pequeno bloco HTML/CSS inline com um spinner animado centralizado na tela
- Quando o React montar via `createRoot().render()`, ele substituira automaticamente todo o conteudo do root (spinner + SEO oculto) pela aplicacao

### Resultado
- **F5**: usuario ve um spinner discreto em vez do conteudo estatico
- **Crawlers**: continuam lendo o conteudo de SEO normalmente
- **React monta**: substitui tudo como antes, sem mudancas nos componentes
