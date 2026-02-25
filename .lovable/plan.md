
# Esconder Login Social no Modo "Criar Conta"

## Problema

Quando o usuario clica em "Criar conta", os botoes de login social (Google/Apple) e o separador "ou continue com e-mail" continuam aparecendo. Esses elementos so fazem sentido no modo de login - no cadastro, o formulario de e-mail com foto, nome e cidade ja e suficiente.

## Alteracao

### `src/pages/Login.tsx`

Envolver os botoes sociais e o separador em uma condicao `{mode === "login" && (...)}` para que so aparecam no modo login:

- Linhas 54-67: Envolver `SocialLoginButtons` e o separador em `{mode === "login" && (<> ... </>)}`
- Adicionar `AnimatePresence` para transicao suave ao alternar entre modos

## Resultado

- **Modo login**: Mostra botoes sociais + separador + formulario de e-mail/senha
- **Modo criar conta**: Mostra apenas o formulario com foto, nome, cidade, e-mail e senha (sem botoes sociais)
