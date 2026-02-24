

## Corrigir login: sessao nao persiste apos autenticacao Auth0

### Problema

Apos o login via Auth0, o header continua mostrando "Fazer Login". Os logs da edge function `auth0-bridge` mostram que a funcao e chamada **mais de 10 vezes** em sequencia rapida. Apenas a primeira chamada cria a sessao com sucesso; as demais entram em race condition e provavelmente invalidam a sessao anterior ao gerar novos magic links.

### Causa raiz

No `AuthContext.tsx`, tres problemas:

1. **Reset prematuro do `bridgeCalledRef`**: O useEffect que reseta `bridgeCalledRef.current = false` quando `isAuthenticated` muda e acionado durante transicoes de estado do Auth0, permitindo que o bridge seja chamado novamente.

2. **Sem verificacao de sessao existente**: O efeito que chama o bridge nao verifica se ja existe uma sessao Supabase ativa antes de chamar a edge function. Em cada reload, mesmo com sessao valida, o bridge e invocado novamente.

3. **Chamadas simultaneas**: Nao ha mutex/lock para prevenir chamadas concorrentes ao bridge. Multiplas chamadas geram multiplos magic links, e apenas o ultimo verifyOtp produz uma sessao valida — mas as chamadas posteriores podem sobreescrever a sessao da anterior.

### Plano de correcao

**Editar `src/contexts/AuthContext.tsx`**:

1. **Verificar sessao Supabase existente antes de chamar o bridge**
   - No inicio do `callBridge`, verificar `supabase.auth.getSession()`
   - Se ja houver uma sessao valida, pular a chamada ao bridge e usar a sessao existente
   - Isso evita chamadas desnecessarias ao bridge apos reload da pagina

2. **Adicionar mutex para evitar chamadas concorrentes**
   - Usar um segundo ref (`bridgeInProgressRef`) como lock
   - Setar `true` no inicio de `callBridge`, `false` ao final
   - Se ja estiver em progresso, retornar sem fazer nada

3. **Corrigir o reset do `bridgeCalledRef`**
   - Remover o useEffect separado que reseta `bridgeCalledRef` quando `isAuthenticated` muda
   - Mover o reset para dentro do `handleSignOut`, onde ja esta sendo feito corretamente
   - Isso evita que transicoes intermediarias de estado do Auth0 resetem o flag

4. **Melhorar o tratamento do `setSession`**
   - Apos `setSession` com sucesso, setar o `user` imediatamente usando os dados retornados pelo bridge (sem esperar o `onAuthStateChange`)
   - Isso garante que o header atualize instantaneamente

### Detalhes tecnicos

Mudancas no useEffect principal do bridge:

```text
// Antes de chamar o bridge, verificar sessao existente:
const { data: existingSession } = await supabase.auth.getSession();
if (existingSession?.session) {
  // Sessao ja existe, setar usuario e retornar
  const supaUser = existingSession.session.user;
  setUser({ id: supaUser.id, email: supaUser.email, ... });
  setIsLoading(false);
  return;
}

// Adicionar lock de concorrencia:
if (bridgeInProgressRef.current) return;
bridgeInProgressRef.current = true;
try {
  // ... chamada ao bridge existente ...
} finally {
  bridgeInProgressRef.current = false;
}
```

Remocao do useEffect problemático:

```text
// REMOVER este useEffect inteiro:
useEffect(() => {
  if (!isAuthenticated) {
    bridgeCalledRef.current = false;
  }
}, [isAuthenticated]);
```

### Arquivos alterados

- `src/contexts/AuthContext.tsx` — unico arquivo a ser modificado
