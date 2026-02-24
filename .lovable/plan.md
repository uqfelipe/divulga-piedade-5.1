
# Corrigir erro de upload de avatar no registro

## Problema
O upload do avatar acontece **antes** de criar a conta. Como o usuario ainda nao esta autenticado, a policy de storage (`auth.role() = 'authenticated'`) bloqueia o upload com erro "new row violates row-level security policy".

## Solucao

Mudar a abordagem: em vez de fazer upload para o Supabase Storage (que exige autenticacao), usar a Edge Function `imgbb-upload` como proxy para hospedar a imagem temporariamente, ou mais simples: **adicionar uma policy de INSERT permitindo uploads anonimos na pasta `registration/` do bucket `avatars`**.

### Abordagem escolhida: Policy de upload anonimo restrita

Criar uma nova RLS policy no storage que permite uploads anonimos **apenas** no bucket `avatars` e **apenas** em arquivos com prefixo `registration/`:

```sql
CREATE POLICY "Allow anonymous avatar upload for registration"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = 'registration'
);
```

Isso limita uploads anonimos a uma pasta especifica, sem afetar a seguranca dos demais buckets.

### Alteracoes no codigo

**`src/components/auth/EmailLoginForm.tsx`**:
- Mudar o upload para usar a pasta `registration/` em vez do userId (que nao existe ainda)
- Chamar `uploadImagem(avatarFile, 'avatars', undefined, 'avatar')` sem userId, gerando path como `registration/timestamp-random.webp`

**`src/services/uploadImage.ts`**:
- Nenhuma alteracao necessaria - ja suporta `userId` como undefined

### Fluxo atualizado
1. Usuario seleciona foto no formulario de registro
2. Ao clicar "Criar conta", faz upload para `avatars/registration/xxx.webp` (sem autenticacao - permitido pela nova policy)
3. URL da imagem e passada como metadata no `signUp`
4. Trigger `handle_new_user` salva a URL no perfil
5. Apos verificacao de email e primeiro login, o usuario ja tem avatar

### Detalhes tecnicos

Migracao SQL:
- Adicionar policy de INSERT anonimo restrita ao bucket `avatars`, pasta `registration/`

Arquivo editado:
- `src/components/auth/EmailLoginForm.tsx` - ajustar chamada de upload para nao passar userId (usar pasta `registration/`)
