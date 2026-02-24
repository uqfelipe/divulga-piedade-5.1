

# Limpar AuthContext - Remover Facebook e Twitter

## Alteracoes em `src/contexts/AuthContext.tsx`

1. Remover `signInWithFacebook` e `signInWithTwitter` da interface `AuthContextType`
2. Remover as linhas que criam essas funcoes (`const signInWithFacebook = ...` e `const signInWithTwitter = ...`)
3. Remover essas funcoes do objeto `value` passado ao Provider
4. Corrigir o bloco duplicado/corrompido que existe no arquivo (linhas com `signInWithTwitter` soltas dentro do `onAuthStateChange`)

## Arquivo editado
- `src/contexts/AuthContext.tsx`

