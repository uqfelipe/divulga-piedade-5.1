
# Relatório de Auditoria de Código — Divulga Piedade

## Resumo Executivo

O projeto está **bem estruturado** na maioria das áreas, com boas práticas de lazy loading, realtime consolidado e logging centralizado. Foram identificados **5 arquivos órfãos**, **2 componentes duplicados**, **1 problema crítico de logs em produção**, e várias oportunidades de limpeza de médio impacto.

---

## 1. Arquivos Órfãos / Componentes Não Utilizados

### Crítico — Componentes existem mas nunca são importados

| Arquivo | Motivo |
|---|---|
| `src/components/profile/ProfileStats.tsx` | Nenhum arquivo importa este componente. Foi substituído pela nova UI inline do `Profile.tsx`. |
| `src/components/profile/ProfileMenu.tsx` | Nenhuma página importa este componente. A página `Profile.tsx` tem seu próprio menu construído inline. |
| `src/components/profile/ProfileIncompleteAlert.tsx` | Nunca importado em nenhum lugar. A lógica de alerta foi duplicada diretamente no `ProfileInfo.tsx`. |

### Médio — Lógica duplicada entre dois hooks quase idênticos

| Arquivo | Problema |
|---|---|
| `src/hooks/useUserRole.ts` | Busca roles do usuário autenticado via `useAuth()`. |
| `src/hooks/useUserRoleById.ts` | Busca roles de qualquer userId passado por parâmetro. |

Ambos têm **a mesma query SQL** e lógica idêntica. O `useUserRole` poderia ser reimplementado usando `useAuth()` para pegar o `user.id` e chamar `useUserRoleById` — eliminando a duplicação.

### Médio — Dois componentes de barra de pesquisa quase idênticos

| Arquivo | Diferença |
|---|---|
| `src/components/SearchBar.tsx` | Usado em 7+ lugares (AllBusinesses, AllUsers, AllServices, etc.) |
| `src/components/sellItems/SellItemSearchBar.tsx` | Usado somente em SellItems e MySellItems |

Os dois são **praticamente o mesmo componente** com diferenças mínimas de estilo (placeholder e margem). O `SellItemSearchBar` poderia ser substituído pelo `SearchBar` genérico com uma prop de placeholder.

---

## 2. Código com Responsabilidade Misturada

### Médio — `useCoverActions.tsx` usa `window.location.reload()`

No hook `src/hooks/profile/useCoverActions.tsx` (linha 100), após upload da capa, o código faz:

```ts
setTimeout(() => {
  window.location.reload();
}, 500);
```

Isso é uma **abordagem legada**. A página usa React Query com `refetch()`, que já existe no `Profile.tsx`. O `window.location.reload()` quebra a separação entre camada de estado e camada de UI — o hook de dados não deveria forçar reload de página.

### Médio — `useAccountActions.tsx` — `handleSupport` é um stub

```ts
const handleSupport = () => {
  toast({ title: "Ajuda e Suporte", description: "A seção de ajuda e suporte será implementada em breve." });
};
```

Este método é exportado mas **nunca é chamado** pela página `Profile.tsx`, que agora usa um link direto para WhatsApp. O método está obsoleto dentro do hook.

### Médio — `ProfileInfo.tsx` duplica lógica de `ProfileIncompleteAlert.tsx`

Ambos calculam `isProfileComplete()` com a mesma lista de campos obrigatórios:

```ts
// Duplicado em DOIS arquivos:
const requiredFields = [profile.name, profile.cpf, profile.whatsapp, ...]
```

Deveria existir uma única função utilitária.

---

## 3. Hooks de Jogo — Dependência do Realtime Monitorando Tabela Desnecessária

### Médio — `game_scores` monitorado em tempo real sem necessidade

Em `src/hooks/realtime/useConsolidatedRealtime.ts` (linha 87–94), há uma subscription em `game_scores` com delay de 200ms (descrito como "alta frequência durante gameplay"). Porém, o jogo é **single-player** e o ranking é lido apenas nas páginas `/game/ranking` e `/game/stick-hero`. Essa subscription WebSocket ativa em **todas as páginas** desnecessariamente.

---

## 4. `console.error` Direto em Produção

### Crítico — `src/utils/offlineActions.ts` linha 32

```ts
request.onerror = () => {
  console.error('Failed to open IndexedDB:', request.error); // direto, sem logger
  reject(request.error);
};
```

**Todos os outros arquivos** usam `logger.error()` que é silenciado em produção. Este é o único `console.error` direto (fora da definição do próprio `logger.ts`), podendo expor informações técnicas ao usuário final.

---

## 5. Lógica de Negócio no Frontend

### Médio — `useSellItemReport.ts` — auto-ocultar item com 10+ denúncias

```ts
// Se report count >= 10, hide the item
if (reportCount && reportCount.length >= 10) {
  await supabase.from('sell_items').update({ is_active: false }).eq('id', itemId);
}
```

Esta lógica de moderação automática está no **frontend** (client-side), o que significa que:
1. Pode ser contornada por qualquer usuário com acesso ao Supabase Key pública
2. A contagem de `reportCount` usa `select('*')` para contar, sendo ineficiente — deveria usar `count: 'exact'`

O correto seria mover esta lógica para uma **Edge Function** ou **trigger no banco de dados**.

---

## 6. Problemas de Arquitetura Menores

### Opcional — `useUserProfile.tsx` usa `useState/useEffect` em vez de React Query

```ts
// useUserProfile.tsx usa padrão manual:
const [profile, setProfile] = useState<Profile | null>(null);
const [loading, setLoading] = useState<boolean>(true);
```

Enquanto `UserProfileByUsername.tsx` usa corretamente `useQuery`. O `useUserProfile` deveria ser migrado para React Query para consistência e para aproveitar cache.

### Opcional — `ProfileStats.tsx` contém apenas 1 stat

O componente foi projetado para múltiplas stats (usa `array.map`), mas hoje só existe `sellItemsCount`. Além de ser **órfão** (não importado), sua estrutura é superdimensionada para um único stat.

### Opcional — `src/utils/storageHelpers.ts` — comentário de documentação menciona `posts-images`

```ts
// Exemplo: https://projeto.supabase.co/storage/v1/object/public/posts-images/user123/file.jpg
```

O bucket `posts-images` era do sistema de Posts legado que foi removido. O comentário está desatualizado, mas a função é genérica e continua útil.

---

## 7. Verificação de Estrutura de Pastas

A estrutura está **bem organizada** e modular:

```text
src/
├── components/   ✅ Separado por domínio (admin, profile, businesses...)
├── hooks/        ✅ Separado por domínio (profile/, auth/, realtime/)
├── pages/        ✅ Um arquivo por rota
├── contexts/     ✅ Contextos globais isolados
├── utils/        ✅ Funções puras utilitárias
├── types/        ✅ Tipos centralizados por domínio
└── config/       ✅ Configurações separadas
```

Não há pastas duplicadas como `pages_old`, `components_2` ou `backup_v1`.

---

## Tabela de Prioridades

| Prioridade | Item | Ação Recomendada |
|---|---|---|
| **Crítico** | `console.error` direto em `offlineActions.ts` | Substituir por `logger.error` |
| **Crítico** | `ProfileStats`, `ProfileMenu`, `ProfileIncompleteAlert` órfãos | Remover os 3 arquivos |
| **Médio** | `window.location.reload()` em `useCoverActions.tsx` | Substituir por callback `onSuccess` / `refetch` |
| **Médio** | `handleSupport` obsoleto em `useAccountActions.tsx` | Remover o método |
| **Médio** | Lógica de auto-ocultação de denúncia no frontend | Mover para Edge Function ou trigger SQL |
| **Médio** | `useUserRole` duplica `useUserRoleById` | Refatorar para usar composição |
| **Médio** | `SellItemSearchBar` duplica `SearchBar` | Unificar em um único componente |
| **Médio** | `isProfileComplete()` duplicada em 2 lugares | Extrair para `src/utils/profileUtils.ts` |
| **Médio** | Subscription realtime de `game_scores` ativa em todas as páginas | Mover para hook local da página do jogo |
| **Opcional** | `useUserProfile.tsx` usa `useState/useEffect` manual | Migrar para `useQuery` |
| **Opcional** | Comentário de documentação menciona `posts-images` em `storageHelpers.ts` | Atualizar o comentário |
