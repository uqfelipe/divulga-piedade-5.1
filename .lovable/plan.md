

# Geração Automática de Username Baseado no Nome

## O que muda

Quando um novo usuário se cadastra, o sistema vai gerar automaticamente um username baseado no primeiro nome + numero sequencial. Exemplo: "Felipe Fernandes" gera "felipe1". Se "felipe1" ja existe, tenta "felipe2", e assim por diante.

Para usuarios existentes que nao tem username (ou tem um baseado no email), o sistema vai gerar automaticamente quando carregarem o perfil.

## Implementação

### 1. Migração SQL: Atualizar a função `generate_username_from_name`

Substituir a logica atual (que usa underscores e o nome completo) por uma que:
- Pega apenas o **primeiro nome**
- Remove acentos e caracteres especiais
- Converte para minusculo
- Adiciona numero sequencial (1, 2, 3...)
- Verifica disponibilidade antes de atribuir

```
Entrada: "Felipe Fernandes" → felipe1 (ou felipe2, felipe3...)
Entrada: "João Silva" → joao1 (ou joao2, joao3...)
Entrada: "María" → maria1 (ou maria2...)
```

### 2. Migração SQL: Atualizar o trigger `handle_new_user`

Modificar para chamar `generate_username_from_name` com o nome do usuario ao inves de usar o email como base do username.

### 3. Frontend: Auto-gerar username para usuarios existentes sem username

No `src/hooks/profile/useProfileData.tsx`, adicionar logica para:
- Detectar se o usuario nao tem username (campo null/vazio)
- Chamar a funcao `generate_username_from_name` via RPC
- Atualizar o perfil com o username gerado automaticamente

Isso resolve o problema da imagem: usuarios que tentam obter o selo verificado mas nao tem username definido.

## Arquivos

| Arquivo | Acao |
|---|---|
| Migração SQL | Atualizar `generate_username_from_name` + `handle_new_user` |
| `src/hooks/profile/useProfileData.tsx` | Auto-gerar username para usuarios existentes |

## Detalhes tecnicos

- A funcao `generate_username_from_name` usa `extensions.unaccent()` para remover acentos
- O primeiro nome e extraido com `SPLIT_PART(name, ' ', 1)`
- O numero começa em 1 e incrementa ate encontrar um disponível
- Limite de 12 caracteres no username (ja existente no sistema)
- A verificação de disponibilidade usa a funcao `is_username_available` ja existente
- Usuarios que ja definiram username manualmente nao serao afetados

