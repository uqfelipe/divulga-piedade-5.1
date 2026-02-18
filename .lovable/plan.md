

## Melhorar a pagina de Perfil (/profile)

### O que muda

A pagina de perfil sera simplificada, removendo a aba "Jogo" e tornando o layout mais compacto e profissional.

### Alteracoes planejadas

**1. Remover a aba "Jogo" do `UserProfileTabs.tsx`**
- Remover a tab "Jogo" e o conteudo `GameProfileSection`
- Manter apenas a aba "A Venda" (sem precisar de tabs se so tiver uma, exibir diretamente)
- Adicionar uma aba "Sobre" com as informacoes do perfil (bio, cidade, instagram, etc.)

**2. Simplificar `ProfileStats.tsx`**
- Remover o card de "Moedas" (ja que o jogo nao e mais destaque)
- Manter apenas "Publicacoes" e "A Venda"
- Layout mais compacto com cards menores

**3. Reorganizar o `Profile.tsx`**
- Mover os botoes de "Suporte via WhatsApp" e "Sair da conta" para fora da secao do jogo, colocando-os no final da pagina
- Layout mais limpo e direto

**4. Atualizar `GameProfileSection.tsx`**
- Nao sera mais importado nas tabs do perfil (pode continuar existindo para uso em outros lugares)

### Resultado esperado

- Perfil mais limpo com 2 stats (Publicacoes, A Venda)
- Tabs: "Sobre" (informacoes pessoais) e "A Venda" (itens)
- Botoes de Suporte e Logout no final da pagina
- Visual mais profissional e compacto

### Detalhes tecnicos

- **`src/components/profile/UserProfileTabs.tsx`**: Substituir tab "Jogo" por tab "Sobre" com informacoes do perfil (bio, cidade, bairro, instagram, genero, etc.). Remover import do `GameProfileSection`.
- **`src/components/profile/ProfileStats.tsx`**: Remover stat "Moedas", mudar grid de 3 para 2 colunas.
- **`src/pages/Profile.tsx`**: Adicionar `WhatsAppButton` e `LogoutButton` apos as tabs, fora do contexto do jogo.

