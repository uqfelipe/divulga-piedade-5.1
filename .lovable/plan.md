
# Redesign da Pagina do Usuario (/user/:id)

## Objetivo
Reestruturar a pagina de perfil publico para seguir o mesmo layout visual da pagina /profile, mantendo consistencia entre as duas experiencias.

## Mudancas Principais

### 1. Simplificar o UserProfileHeader
O header atual exibe muitas informacoes em um grid de cards (idade, genero, religiao, etc.). Sera simplificado para mostrar apenas:
- Avatar grande com efeito de sobreposicao na capa (como /profile)
- Nome com selo verificado
- Badge de plano (Verificado/Free)
- Badge de role (Admin/Moderador)

### 2. Adicionar cards de contato no estilo do /profile
Abaixo do header, adicionar os cards com estilo `bg-muted/50 rounded-xl`:
- Username (@handle)
- WhatsApp (formatado com mascara brasileira)
- Email
- Instagram (se disponivel)

### 3. Manter as abas existentes
As abas "Sobre" e "A Venda" continuam funcionando, com as informacoes detalhadas (bio, localizacao, relacionamento, etc.) na aba "Sobre".

### 4. Manter ProfileStats
Os cards de estatisticas (Publicacoes e A Venda) continuam no mesmo lugar.

---

## Detalhes Tecnicos

### Arquivo: `src/components/profile/UserProfileHeader.tsx`
- Remover o grid de cards informativos (idade, genero, religiao, cidade, instagram)
- Remover a bio do header (ja existe na aba "Sobre")
- Adicionar badge de plano (Verificado/Free) usando `isVerifiedActive()` do utils
- Manter avatar, nome, selo verificado e role badge
- Reduzir o tamanho do avatar de `w-40 h-40` para `w-32 h-32` para ficar igual ao /profile

### Arquivo: `src/pages/UserProfile.tsx`
- Adicionar secao de cards de contato (username, whatsapp, email, instagram) entre o header e os stats
- Importar `formatPhone` para exibir o WhatsApp formatado
- Importar icones necessarios (MessageCircleMore, Mail, Instagram)
- Usar `isVerifiedActive` para verificar status do selo

### Arquivo: `src/components/profile/UserProfileTabs.tsx`
- Nenhuma mudanca significativa - as abas ja exibem as informacoes detalhadas corretamente

### Estrutura visual final:
```text
+---------------------------+
|        CAPA (cover)       |
+---------------------------+
|        [Avatar]           |
|      Nome + Selo          |
|    Badge Plano/Free       |
|    Badge Role (se tiver)  |
+---------------------------+
|  @ username               |
|  WhatsApp formatado       |
|  Email                    |
|  Instagram (se tiver)     |
+---------------------------+
|  [Stats: Posts | A Venda] |
+---------------------------+
|  [Tabs: Sobre | A Venda]  |
+---------------------------+
```
