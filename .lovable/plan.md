
## Melhorar a Transicao de Pagina ao Atualizar

### Problema Atual
Quando a pagina e atualizada (refresh), o `LoadingScreen` aparece de forma abrupta (skeletons sem animacao) e a transicao para o conteudo real e instantanea, sem suavidade. O `AnimatedPage` so anima navegacoes internas (slide left/right), nao o carregamento inicial.

### Solucao

Melhorar a experiencia em 3 frentes:

**1. Animar o LoadingScreen com fade-in**
- Adicionar animacao de entrada suave (`animate-fade-in`) ao `LoadingScreen` para que os skeletons aparecam gradualmente em vez de piscar na tela.
- Adicionar animacao de pulso sutil nos skeletons para dar feedback visual de carregamento ativo.

**2. Animar a transicao do conteudo carregado (fade-in)**
- No `AnimatedPage`, quando `direction === 'none'` (refresh/carregamento inicial), usar um fade-in com leve scale em vez de aparecer instantaneamente (`center` sem animacao).
- Criar uma variante `fadeIn` que faz `opacity: 0 -> 1` com `scale: 0.98 -> 1` para uma entrada elegante.

**3. Adicionar splash visual no index.html**
- Substituir o conteudo estatico do `<div id="root">` por um mini splash screen com o logo/nome "Divulga Caratinga" centralizado e uma animacao CSS pura de fade/pulse, que sera substituido automaticamente quando o React montar.

---

### Detalhes Tecnicos

**`src/components/common/LoadingScreen.tsx`**
- Envolver o container principal com classes `animate-fade-in` do Tailwind.
- Adicionar `animate-pulse` nos grupos de skeletons com delays escalonados para um efeito cascata.

**`src/components/AnimatedPage.tsx`**
- Adicionar variante `fadeIn` aos variants:
```text
fadeIn: { opacity: 0, scale: 0.98 }
```
- Alterar `getInitialState()` para retornar `'fadeIn'` quando `direction === 'none'` (em vez de `'center'`, que pula a animacao).

**`index.html`**
- Substituir o conteudo SEO visivel dentro de `<div id="root">` por um splash centralizado com CSS inline:
  - Logo/nome "Divulga Caratinga" centralizado vertical e horizontalmente
  - Animacao CSS `@keyframes` de pulse no nome
  - Fundo usando a cor do tema (`#04ABD0` claro ou neutro)
  - Manter o bloco `<noscript>` com os links SEO intacto
