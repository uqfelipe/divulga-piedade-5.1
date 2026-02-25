

# Refinamento do Modo Escuro

## Diagnostico

O modo escuro atual tem varios problemas visuais que fazem a interface parecer "flat" e sem vida comparado ao modo claro:

1. **Sombras eliminadas**: A regra `.dark .shadow-sm, .shadow, .shadow-md` remove TODAS as sombras e substitui por bordas planas - mata a profundidade visual dos cards
2. **Accent sem personalidade**: O `--accent` no dark mode e um cinza generico (`240 3.7% 15.9%`) sem tonalidade azul, perdendo a identidade da marca
3. **Card hover invisivel**: O `.card-hover:hover` usa `rgba(0,0,0,0.06)` que e invisivel em fundos escuros
4. **Gradientes nao adaptados**: `.divulga-gradient-light` e `.soft-gradient` nao tem versao dark
5. **Fundo muito escuro e plano**: O background e card sao quase iguais (`5%` vs `8%` lightness), sem separacao visual

## Alteracoes

### 1. `src/index.css` - Variaveis e regras dark mode

**Variaveis `.dark`:**
- `--background`: manter `240 10% 3.9%` (fundo principal bem escuro)
- `--card`: aumentar para `240 10% 10%` (mais separacao visual do fundo)
- `--accent`: trocar de cinza generico para azul sutil `214 30% 18%` (identidade da marca)
- `--accent-foreground`: usar `214 70% 75%` (texto sobre accent com contraste)
- `--border`: subir levemente para `240 5% 18%` (bordas mais visiveis)
- `--input`: alinhar com border `240 5% 18%`
- `--muted`: ajustar para `240 5% 14%` (mais contraste com card)
- `--divulga-bg`: alinhar com background `240 10% 3.9%`
- `--divulga-card`: alinhar com card `240 10% 10%`

**Regra de sombras dark (linhas 183-187):**
- Remover a regra que elimina todas as sombras
- Substituir por sombras sutis escuras: `shadow-[0_2px_8px_rgba(0,0,0,0.3)]` via CSS
- Manter a borda sutil mas com sombra junto

**Card hover dark:**
- Adicionar `.dark .card-hover:hover` com `box-shadow: 0 4px 20px rgba(0,0,0,0.4)`

**Gradientes dark:**
- `.dark .divulga-gradient-light`: gradient com tons escuros do azul
- `.dark .soft-gradient`: gradient sutil com tons da marca

**Glow effects dark:**
- `.dark .divulga-glow`: aumentar opacidade do glow para compensar fundo escuro

### 2. `src/components/Header.tsx` - Shadow dark mode
- Ajustar o shadow inline para funcionar em dark: usar `dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]`

### 3. `src/components/BottomNavigation.tsx` - Shadow dark mode
- Ajustar shadow do nav para dark: `dark:shadow-[0_-2px_10px_rgba(0,0,0,0.3)]`

### 4. `src/components/DriverCard.tsx` - Cores dark mode
- O `bg-amber-50` do rating badge ja tem `dark:bg-amber-500/10` - OK
- Verificar que `border-l` funciona bem com as novas cores

### 5. `src/components/businesses/BusinessCard.tsx` - Cores dark mode
- O status badge `text-green-600` ja tem `dark:text-green-400` - OK  
- Garantir que `border-border/50` fica visivel com o novo valor de border

### 6. `src/components/news/NewsCard.tsx` - Card dark hover
- O `hover:shadow-xl` precisa funcionar em dark mode com a remocao da regra que mata sombras

## Resumo de arquivos

| Arquivo | Alteracao |
|---------|-----------|
| `src/index.css` | Variaveis dark, regra de sombras, gradientes dark, hover dark |
| `src/components/Header.tsx` | Shadow compativel com dark |
| `src/components/BottomNavigation.tsx` | Shadow compativel com dark |

Total: 3 arquivos

