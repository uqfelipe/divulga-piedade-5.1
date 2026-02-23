

## Problema: "Bad ID token"

O token emitido pelo Firebase Auth usa o Client ID do projeto Firebase (`divulgapiedadeoficial`, sender ID `440016984215`), mas no Supabase voce configurou o Client ID de outro projeto Google Cloud (`divulga-piedade-474803`). Como os IDs nao batem, o Supabase rejeita o token.

## Solucao

Existem **duas opcoes**. A Opcao A e a mais simples:

### Opcao A: Usar o Client ID correto do Firebase no Supabase

1. Acesse o **Firebase Console** > **Project Settings** (engrenagem) > aba **General**
2. Role ate a secao **Your apps** e localize o app Web
3. Copie o **Web client ID** que aparece ali (ele sera algo como `440016984215-xxxx.apps.googleusercontent.com`)
4. Alternativamente, va em **Authentication > Sign-in method > Google** e clique para expandir - voce vera o **Web client ID** e **Web client secret**
5. No **Supabase Dashboard > Authentication > Providers > Google**:
   - Cole esse Client ID do Firebase (nao o `103368533177-...`)
   - Cole o Client Secret correspondente do Firebase
   - Salve

### Opcao B: Fazer o Firebase usar o seu Client ID existente

Se preferir manter o Client ID `103368533177-...`:

1. No **Firebase Console > Authentication > Sign-in method > Google**
2. Expanda a configuracao e em **Web SDK configuration**
3. Substitua o Client ID pelo `103368533177-b9efji7rf9v7bqptuapuu6bmdd2l3kac.apps.googleusercontent.com`
4. Substitua o Client Secret pelo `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`
5. Salve
6. No Supabase, mantenha o mesmo Client ID e Secret

### Resumo

O ponto chave: o **Client ID no Supabase** deve ser **exatamente o mesmo** que o Firebase usa para gerar o ID Token. Caso contrario, o Supabase rejeita com "Bad ID token".

### Nenhuma alteracao de codigo e necessaria

O codigo atual (`signInWithIdToken`) ja esta correto. O problema e apenas de configuracao nos dashboards.

