
# Refinar a Pagina de Login

## Melhorias visuais planejadas

### 1. Reorganizar a ordem dos elementos
- Colocar os **botoes sociais (Google/Apple) primeiro**, acima do formulario de email/senha
- Isso segue o padrao moderno de login (como Patreon, Notion, etc.) onde o metodo mais rapido aparece primeiro
- O separador "ou continue com" fica entre os botoes sociais e o formulario de email

### 2. Melhorar o header/logo
- Adicionar uma descricao sutil abaixo do titulo ("Entrar na sua conta" / "Criar sua conta")
- Adicionar um emoji ou icone decorativo sutil para dar mais vida

### 3. Refinar os botoes sociais
- Adicionar bordas mais definidas e sombras sutis
- Manter o hover scale que ja existe

### 4. Melhorar o formulario de email
- Adicionar animacao suave de transicao entre login e registro (usando framer-motion, ja instalado)
- Melhorar espacamento entre os campos
- Estilizar o link "Esqueceu a senha?" com alinhamento a direita
- Melhorar o botao principal com gradiente ou sombra

### 5. Melhorar o rodape
- Estilizar os links de Termos e Privacidade com mais destaque

### 6. Fundo da pagina
- Adicionar um gradiente sutil ou padrao decorativo no fundo para nao ser tao "flat"

## Alteracoes tecnicas

### `src/pages/Login.tsx`
- Reorganizar a ordem: Social buttons -> Separador -> Email form
- Adicionar gradiente de fundo sutil
- Adicionar animacao de fade-in com framer-motion
- Melhorar espacamento e tipografia do header

### `src/components/auth/SocialLoginButtons.tsx`
- Refinar estilos dos botoes (sombra sutil, bordas mais definidas)
- Remover `mr-2` dos icones (usar gap do flex)

### `src/components/auth/EmailLoginForm.tsx`
- Alinhar "Esqueceu a senha?" a direita
- Adicionar transicao suave entre modos login/registro
- Melhorar o botao de submit com sombra
- Refinar o upload de avatar com ring animado

### Nenhuma alteracao de logica ou banco de dados - apenas visual/UX
