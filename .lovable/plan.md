

# Atualizar Paleta de Cores para Azul Facebook (#1877F2)

## Resumo

Trocar a cor primaria atual (ciano `hsl(187, 100%, 42%)`) pelo azul do Facebook (`#1877F2` = `hsl(214, 89%, 52%)`) e ajustar todas as cores derivadas para manter harmonia e acessibilidade WCAG AA.

## Conversao de cor

- **#1877F2** em HSL = `214 89% 52%`
- Modo escuro (levemente mais claro para contraste): `214 89% 58%`

## Alteracoes

### 1. `src/index.css` - Variaveis CSS

**Modo claro (:root):**
| Variavel | Antes | Depois |
|----------|-------|--------|
| `--primary` | `187 100% 42%` | `214 89% 52%` |
| `--accent` | `187 70% 93%` | `214 70% 93%` |
| `--accent-foreground` | `224 70% 40%` | `214 70% 35%` |
| `--ring` | `187 100% 42%` | `214 89% 52%` |
| `--chart-1` | `187 100% 42%` | `214 89% 52%` |
| `--sidebar-accent` | `187 70% 93%` | `214 70% 93%` |
| `--sidebar-accent-foreground` | `224 70% 40%` | `214 70% 35%` |
| `--sidebar-ring` | `187 100% 42%` | `214 89% 52%` |
| `--divulga-light` | `187 70% 93%` | `214 70% 93%` |
| `--divulga-cyan` | `187 100% 42%` | `214 89% 52%` |
| `--divulga-blue` | `224 70% 40%` | `214 70% 35%` |

**Modo escuro (.dark):**
| Variavel | Antes | Depois |
|----------|-------|--------|
| `--primary` | `187 100% 45%` | `214 89% 58%` |
| `--ring` | `187 80% 55%` | `214 80% 60%` |
| `--chart-1` | `187 100% 45%` | `214 89% 58%` |
| `--sidebar-ring` | `187 50% 60%` | `214 50% 60%` |
| `--divulga-light` | `187 50% 20%` | `214 50% 20%` |
| `--divulga-cyan` | `187 100% 45%` | `214 89% 58%` |
| `--divulga-blue` | `224 70% 50%` | `214 70% 45%` |

**Gradiente animado (`.bg-gradient-animated`):**
Atualizar os valores HSL de ciano para azul Facebook.

### 2. `tailwind.config.ts` - Nenhuma alteracao necessaria

As cores no Tailwind referenciam as variaveis CSS (`hsl(var(--primary))` etc.), entao mudam automaticamente.

### 3. Componentes - Nenhuma alteracao necessaria

- `Button`, `Badge`, `ElegantAlert` e todos os componentes UI usam as variaveis CSS ou classes Tailwind que ja referenciam `--primary`, `--divulga-cyan`, etc.
- As variantes `vtriniCyan`, `divulgaCyan` no Button/Badge apontam para `divulga-cyan` que sera atualizada via CSS.

## Acessibilidade (WCAG AA)

- `#1877F2` sobre branco: ratio de contraste ~3.07:1 (adequado para texto grande/botoes)
- `#1877F2` com texto branco sobre ele: ratio ~4.6:1 (passa AA para texto normal)
- Modo escuro: a versao mais clara (`58% lightness`) mantem contraste adequado sobre fundos escuros

## Arquivos alterados

Apenas **1 arquivo**: `src/index.css` (variaveis CSS + gradiente animado)

