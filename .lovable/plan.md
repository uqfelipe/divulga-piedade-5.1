
# Adicionar Moderação de IA nas Imagens da Loja

## Escopo

Adicionar verificação automática de conteúdo impróprio em todos os pontos de upload de imagens da loja do usuário:

- Logo / Avatar da loja
- Foto de capa da loja
- Fotos da galeria
- Imagens de produtos (na página `/gerenciar-loja/produto`)

## Decisão de Design

Para imagens da **loja** (diferente do perfil pessoal), a moderação irá:

1. **Bloquear** o upload e remover o arquivo do Storage se reprovado
2. **Não banir** o usuário automaticamente — apenas impedir o upload com mensagem clara
3. O banimento automático continua exclusivo de fotos de perfil/capa pessoal

Isso evita que um comerciante seja banido por engano ao subir, por exemplo, uma foto de produto de lingerie (que a IA pode interpretar de forma errada).

## Arquivos a Modificar

### 1. `src/hooks/useManageStore.ts`

Adicionar uma função auxiliar `moderateImage` dentro do hook e chamá-la em 4 funções:

**`uploadAvatar`** — após obter a URL:
```ts
const modResult = await moderateStoreImage(url, 'Logo da loja');
if (!modResult) {
  // remove arquivo do storage e retorna null
  return null;
}
// continua salvando no banco
```

**`uploadCover`** — mesma lógica após obter a URL.

**`addGalleryPhoto`** — mesma lógica após obter a URL.

**`uploadProductImage`** — atualmente delega para `uploadImageToSupabase`. Criar uma versão com moderação: faz o upload, modera, e se reprovado apaga do Storage e retorna `''`.

### Função auxiliar `moderateStoreImage`:
```ts
const moderateStoreImage = async (url: string, label: string): Promise<boolean> => {
  try {
    const { data: modResult, error } = await supabase.functions.invoke('moderate-content', {
      body: { imageUrls: [url], title: label, description: '', userId: user?.id },
    });
    if (!error && modResult && modResult.safe === false) {
      toast({
        title: 'Imagem reprovada',
        description: modResult.reason || 'A imagem contém conteúdo inapropriado.',
        variant: 'destructive',
        duration: Infinity,
      });
      return false;
    }
  } catch (e) {
    // falha aberta: permitir upload se a moderação falhar
  }
  return true;
};
```

### 2. `src/pages/ManageStoreProduct.tsx`

A função `handleImageUpload` chama `uploadProductImage` do hook. Como a moderação será embutida no hook, o resultado já será controlado — se `url` for `''` (reprovada), não adiciona à lista de imagens.

Adicionar feedback visual: enquanto modera, o estado `uploading` já está ativo, então o spinner já aparece.

## Fluxo Completo

```text
Usuário seleciona imagem
        ↓
Upload para Storage (bucket)
        ↓
Chama moderate-content com a URL pública
        ↓
    ┌─────────────────┐
    │  safe === true  │──→ Salva URL no banco → Toast de sucesso
    └─────────────────┘
    ┌─────────────────┐
    │  safe === false │──→ Remove do Storage → Toast de erro → Retorna null/''
    └─────────────────┘
```

## Arquivo Modificado

| Arquivo | Mudança |
|---|---|
| `src/hooks/useManageStore.ts` | Adicionar `moderateStoreImage` e chamar em `uploadAvatar`, `uploadCover`, `addGalleryPhoto`, `uploadProductImage` |

O `ManageStoreProduct.tsx` não precisa de alteração — o controle já acontece na camada do hook.
