
# Corrigir Exibição da Imagem na Página de Banimento

## Problema Identificado

O fluxo atual tem uma contradição:

1. Usuário faz upload da imagem no Storage → obtém URL pública
2. Cliente chama `moderate-content` com a URL
3. **Edge function** (servidor): se reprovada → salva `ban_image_url` com essa URL no perfil do usuário
4. **Cliente**: se `safe === false` → **deleta a imagem do Storage** e retorna

O resultado é que a URL fica salva em `ban_image_url` no banco, mas o arquivo correspondente foi apagado do Storage — por isso a imagem aparece quebrada na página `/banido`.

## Solução

Remover as chamadas de deleção do Storage nos hooks do cliente (`useAvatarActions.tsx` e `useCoverActions.tsx`) quando a moderação rejeita o conteúdo. A imagem deve ser **mantida no Storage** como evidência do banimento, já que a URL é salva no perfil para ser exibida na página `/banido` e no painel admin.

O Edge Function `moderate-content` já é responsável por banir o usuário e salvar a URL — não é responsabilidade do cliente apagar a evidência.

## Arquivos a Modificar

### `src/hooks/profile/useAvatarActions.tsx`

Remover o bloco de deleção do storage dentro do `if (!modError && modResult && modResult.safe === false)`:

```tsx
// REMOVER estas linhas:
const filePath = uploadedUrl.split('/avatars/')[1]?.split('?')[0];
if (filePath) {
  await supabase.storage.from('avatars').remove([filePath]);
}
```

Manter apenas o toast de feedback e o `return`.

### `src/hooks/profile/useCoverActions.tsx`

Remover o bloco de deleção do storage dentro do `if (!modError && modResult && modResult.safe === false)`:

```tsx
// REMOVER esta linha:
await supabase.storage.from('profile-covers').remove([fileName]);
```

Manter apenas o toast de feedback e o `return`.

## Resultado Esperado

Quando um usuário tenta fazer upload de conteúdo impróprio:
1. Imagem permanece no Storage (como evidência)
2. URL é salva corretamente em `ban_image_url` no perfil
3. Usuário é banido e redirecionado para `/banido`
4. A página `/banido` exibe a imagem reprovada corretamente
5. O painel admin também exibe a imagem ao clicar no badge "Banido"

## Observação de Segurança

As imagens de evidência ficam em buckets do Supabase Storage com URLs públicas. Isso é intencional — são usadas apenas para exibição administrativa e na página de banimento do próprio usuário. Não há exposição de dados de terceiros.
