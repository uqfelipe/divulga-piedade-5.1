
# Alterar tema de azul para verde (#00C98D)

## Cor alvo
`#00C98D` = HSL `162 100% 39%` (verde esmeralda)

## Arquivos a modificar

### 1. `src/index.css` - Variáveis CSS (principal)

**Modo claro (:root):**
- `--primary`: `214 89% 52%` → `162 100% 39%`
- `--ring`: `214 89% 52%` → `162 100% 39%`
- `--accent`: `214 70% 93%` → `162 70% 93%`
- `--accent-foreground`: `214 70% 35%` → `162 70% 25%`
- `--sidebar-accent`: `214 70% 93%` → `162 70% 93%`
- `--sidebar-accent-foreground`: `214 70% 35%` → `162 70% 25%`
- `--sidebar-ring`: `214 89% 52%` → `162 100% 39%`
- `--chart-1`: `214 89% 52%` → `162 100% 39%`
- `--divulga-light`: `214 70% 93%` → `162 70% 93%`
- `--divulga-cyan`: `214 89% 52%` → `162 100% 39%`
- `--divulga-blue`: `214 70% 35%` → `162 70% 25%`

**Modo escuro (.dark):**
- `--primary`: `214 89% 58%` → `162 90% 45%`
- `--ring`: `214 80% 60%` → `162 80% 50%`
- `--accent`: `214 30% 18%` → `162 30% 18%`
- `--accent-foreground`: `214 70% 75%` → `162 70% 75%`
- `--sidebar-accent`: `214 30% 18%` → `162 30% 18%`
- `--sidebar-accent-foreground`: `214 70% 75%` → `162 70% 75%`
- `--sidebar-ring`: `214 50% 60%` → `162 50% 60%`
- `--chart-1`: `214 89% 58%` → `162 90% 45%`
- `--divulga-light`: `214 50% 20%` → `162 50% 20%`
- `--divulga-cyan`: `214 89% 58%` → `162 90% 45%`
- `--divulga-blue`: `214 70% 45%` → `162 70% 35%`

### 2. `index.html` - Meta theme-color e spinner
- `theme-color` de `#04ABD0` → `#00C98D`
- Cor do spinner `border-top-color` de `#04ABD0` → `#00C98D`

### 3. `vite.config.ts` - PWA theme_color
- `theme_color` de `#04ABD0` → `#00C98D`

## Resultado
Toda a interface (botões, links, badges, spinner de loading, barra de status do PWA) passará de azul para verde esmeralda, mantendo a mesma estrutura e sem necessidade de alterar componentes individuais.
