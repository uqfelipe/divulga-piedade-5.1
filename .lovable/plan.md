
# Relatório de Auditoria Completo da Base de Código

---

## 1. Dados Mortos — Código Declarado Mas Nunca Utilizado

### 1.1 Variável declarada e nunca usada — CRÍTICO

**`src/hooks/useBusinessProfile.tsx` — `mockProducts` (linhas 12–46)**

Um array de produtos fictícios (hambúrguer, batata frita, milkshake, combo) está declarado no nível de módulo com o comentário `// Mock products data (will be replaced by JSONB data)`. O projeto já usa JSONB há algum tempo (`getBusinessProducts()` lê de `business.products`), mas esse array nunca foi removido. Ele é carregado em memória toda vez que o módulo é importado e **nunca é referenciado em nenhum lugar do código**.

- Tipo: dado morto / resíduo de versão antiga
- Impacto: memória desperdiçada, confusão de leitura
- Ação: remover as linhas 12–46 de `useBusinessProfile.tsx`

---

### 1.2 Alias de compatibilidade nunca chamado

**`src/utils/imageUpload.ts` — `uploadImageToImgBB` (linha 66–67)**

```ts
// Mantém compatibilidade com código antigo
export const uploadImageToImgBB = uploadImageToSupabase;
```

Uma busca em todo o codebase mostra que `uploadImageToImgBB` é referenciado **somente dentro do próprio arquivo** onde é definido. Nenhum outro arquivo importa esse alias. O sistema migrou para Supabase e o alias ImgBB não tem mais nenhuma utilidade.

- Tipo: resíduo de migração
- Impacto: nenhum em runtime, mas polui a API exportada do módulo
- Ação: remover as linhas 66–67 de `imageUpload.ts`

---

### 1.3 Função de limpeza periódica que não faz nada

**`src/utils/cleanLogout.ts` — `periodicCleanup()` (linhas 128–131)**

```ts
export async function periodicCleanup(): Promise<void> {
  logger.info('[Cleanup] Running periodic cleanup...');
  // Nada a limpar - cache desabilitado
}
```

Em `main.tsx`, um `setInterval` de 1 hora e um listener `window.load` chamam essa função a cada carregamento. O corpo da função não faz absolutamente nada — o comentário confirma isso. O intervalo gera uma entrada no logger a cada hora sem efeito algum.

Da mesma forma, `getStorageUsage()` é exportada mas nunca importada fora do próprio arquivo.

- Tipo: código sem efeito / overhead de timer
- Impacto: timer de 1h ativo desnecessariamente, log poluído
- Ação: remover o `setInterval` e o listener de `load` em `main.tsx`; remover ou preencher `periodicCleanup` e `getStorageUsage`

---

### 1.4 Props declaradas mas não utilizadas no componente

**`src/components/profile/UserProfileTabs.tsx` — interface `UserProfileTabsProps`**

O componente aceita em sua interface: `userId`, `displayProfile` (com 13 subcampos), `isProfileComplete`. Na desestruturação do componente, **apenas `sellItems` é utilizado**. As demais props são recebidas e ignoradas silenciosamente.

- Tipo: props fantasma / interface inflada
- Impacto: chamadores passam dados desnecessários, TypeScript não avisa por causa de `strictNullChecks: false`
- Ação: limpar a interface para refletir o que o componente realmente consome

---

### 1.5 `NavigationContext` e `setDirection` — infraestrutura sem uso real

**`src/contexts/NavigationContext.tsx`** e **`src/components/AnimatedPage.tsx`**

O contexto expõe `setDirection` para mudar a direção da animação de transição de página. Uma busca em todo o codebase revela que `setDirection` **nunca é chamado** fora do contexto onde é definido. O resultado é que `direction` está sempre `'none'`, o que faz `AnimatedPage` sempre renderizar na variante `center` (sem animação lateral). O `NavigationProvider` está ativo em `App.tsx` mas a sua metade interativa (`setDirection`) é infraestrutura morta.

- Tipo: feature incompleta / contexto com metade inutilizada
- Impacto: nenhum em produção, mas gera confusão arquitetural
- Ação: ou implementar o uso de `setDirection` nos links do `BottomNavigation`, ou simplificar o `AnimatedPage` para não depender de direção

---

## 2. Duplicação de Lógica de Upload de Imagens

O projeto possui **três** utilitários de upload separados que fazem essencialmente a mesma coisa (comprime e faz upload para Supabase Storage):

| Arquivo | Função | Bucket |
|---|---|---|
| `src/utils/imageUpload.ts` | `uploadImageToSupabase` | genérico |
| `src/utils/businessImageUpload.ts` | `uploadBusinessImageFromAsset` | `business-images` |
| `src/utils/sellItemImageUpload.ts` | `uploadSellItemImages` | `posts-images` |

Além disso, `useManageStore.ts` também possui uma função `deleteFromStorage` local (linhas 196–204) que duplica a lógica já existente em `src/utils/storageHelpers.ts` → `extractStoragePath` + `deleteStorageImages`. A versão local em `useManageStore` usa uma abordagem mais frágil (split de string) em vez do parser robusto de `storageHelpers`.

- Tipo: duplicação de código / lógica inconsistente
- Impacto: manutenção dobrada, comportamentos levemente diferentes entre os caminhos
- Ação (média prioridade): `deleteFromStorage` local em `useManageStore` deveria usar `deleteStorageImages` de `storageHelpers`

---

## 3. Realtime Duplicado para Avatars

**`src/hooks/useUserAvatar.ts`** — cria um canal Supabase Realtime por instância. Esse hook é instanciado em **3 lugares simultâneos**: `Header.tsx`, `CreateSellItemCard.tsx`, e `Index.tsx`. Cada instância abre seu próprio canal WebSocket `profile-avatar-{userId}`.

O `useConsolidatedRealtime` (em `App.tsx`) já monitora mudanças na tabela `profiles` e invalida caches, tornando o realtime interno de `useUserAvatar` redundante e gerando até 3 conexões extras para o mesmo usuário.

- Tipo: duplicação de subscriptions Realtime
- Impacto: consumo excessivo de conexões WebSocket Supabase
- Ação (média prioridade): remover o listener de realtime de `useUserAvatar` — a invalidação já é feita pelo sistema consolidado

---

## 4. Hooks de Perfil com Granularidade Excessiva

A pasta `src/hooks/profile/` tem 8 hooks separados:
`useProfileData`, `useProfileActions`, `useProfileEditActions`, `useAccountActions`, `useAvatarActions`, `useCoverActions`, `usePasswordActions`, `useThemeActions`

Embora a separação seja intencional, alguns são trivialmente pequenos (ex: `useThemeActions` provavelmente tem 10–20 linhas), causando overhead de importações sem benefício real de reutilização. Isso é **baixa prioridade** — não causa bugs, mas aumenta a complexidade de navegação.

---

## 5. `useSellItems` vs `useSellItemsInfiniteScroll` — Sobreposição de Responsabilidade

`useSellItems.tsx` tem **477 linhas** e mistura responsabilidades:
- Busca de dados (lista de itens)
- Mutações (`createSellItem`, `updateItem`, `hideItem`, `markAsSold`, `deleteItem`, `reportItem`)
- Estado de UI (`loading`, `error`)

Para a listagem pública, `useSellItemsInfiniteScroll` refaz a query de forma separada. Ambos buscam `sell_items` com filtros similares. O hook principal usa `useState/useEffect` manual enquanto o de scroll infinito usa React Query (`useInfiniteQuery`). Arquiteturalmente inconsistente.

- Tipo: inconsistência de padrão de dados
- Impacto: baixo em produção, mas dificulta manutenção
- Ação (baixa prioridade): migrar as queries de leitura de `useSellItems` para React Query, mantendo as mutações

---

## 6. `logger.log` vs `console.log` — Verificação

Nenhum `console.log` solto foi encontrado fora de `logger.ts` e `main.tsx` (onde está em bloco `DEV`). O sistema de logger está corretamente aplicado em todo o codebase. ✅

---

## 7. Estrutura de Arquivos — Observações

- Não foram encontradas pastas duplicadas (`pages_old`, `backup`, etc.) ✅
- Sem arquivos `.js` misturados com `.tsx` ✅
- `src/tailwind.config.lov.json` é um arquivo gerado internamente pelo Lovable e pode ser ignorado
- A pasta `src/assets/` contém arquivos de game (`bgm.mp3`, `coin4.ogg`, `game-background.jpg`, `game-night-background.png`, `wood-log-platform.png`) que serão carregados em bundle mesmo para usuários que nunca acessam a rota de jogo — poderiam ser lazy-loaded

---

## 8. Uso de `(supabase.rpc as any)` — Perda de Tipagem

Em `ratingActions.ts` e `businessResponseActions.ts`, todas as chamadas RPC usam cast `as any` para contornar a tipagem gerada. Isso elimina o benefício do TypeScript nessas funções críticas.

- Tipo: contorno de tipagem
- Impacto: erros de parâmetro RPC só aparecem em runtime, não em build
- Ação: adicionar as assinaturas dos RPCs no tipo `Database` em `types.ts`, ou usar wrapper tipado

---

## Sumário de Prioridades

### Crítico — Remover imediatamente

| Item | Arquivo | Ação |
|---|---|---|
| `mockProducts` — array morto | `useBusinessProfile.tsx` | Remover linhas 12–46 |
| `uploadImageToImgBB` — alias sem uso | `imageUpload.ts` | Remover linhas 66–67 |
| `periodicCleanup` — timer que não faz nada | `main.tsx` | Remover setInterval e listener de load |

### Médio — Refatorar na próxima sprint

| Item | Arquivo | Ação |
|---|---|---|
| Props fantasma em `UserProfileTabs` | `UserProfileTabs.tsx` | Limpar interface |
| Realtime duplicado em `useUserAvatar` | `useUserAvatar.ts` | Remover listener interno |
| `deleteFromStorage` local duplicando `storageHelpers` | `useManageStore.ts` | Usar `deleteStorageImages` do utilitário |

### Opcional — Melhoria arquitetural

| Item | Arquivo | Ação |
|---|---|---|
| `setDirection` nunca chamado | `NavigationContext`, `BottomNavigation` | Implementar ou remover |
| `useSellItems` mistura leitura + mutação | `useSellItems.tsx` | Separar em hooks específicos |
| RPCs sem tipagem (`as any`) | `ratingActions.ts`, `businessResponseActions.ts` | Adicionar tipos RPC ao schema |
| Assets de game carregados globalmente | `src/assets/` | Avaliar lazy-load dos arquivos de audio/imagem do jogo |
