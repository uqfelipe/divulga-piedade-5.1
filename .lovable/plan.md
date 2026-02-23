
# Campo de Username inline na página de Selo Verificado

## Problema atual

Quando o usuário não tem username, a página `/verificado-pagamento` mostra um erro com botão "Voltar ao perfil", forçando o usuário a sair da página, ir no perfil, definir o username, e voltar. Experiência ruim.

## Solução

Substituir a tela de erro por um formulário inline onde o usuário cria o username ali mesmo. Ao salvar, o fluxo de pagamento continua automaticamente, sem redirecionamento.

## Arquivo modificado

**`src/pages/VerifiedPayment.tsx`**

### Mudanças:

1. **Novo estado** `needsUsername` (boolean) -- quando `true`, exibe o formulário de username em vez do erro genérico.

2. **Alterar a lógica do `createPayment`** -- em vez de setar `setError(...)` quando não tem username, setar `setNeedsUsername(true)`.

3. **Importar e usar `useUsernameValidation`** -- o hook já existente que valida formato e disponibilidade do username.

4. **Novo bloco condicional `if (needsUsername)`** que renderiza:
   - Icone informativo (no lugar do erro)
   - Texto explicando que precisa criar um username
   - Campo de input com prefixo "@"
   - Feedback em tempo real (disponível/indisponível/erro de formato)
   - Botão "Salvar e continuar" que:
     a. Valida o username com `checkAvailability`
     b. Faz `UPDATE profiles SET username = X WHERE id = user.id`
     c. Seta `needsUsername(false)` e chama `createPayment()` novamente para prosseguir

5. **Nenhuma mudança** nos outros fluxos (pagamento, QR code, status, etc.) -- tudo continua igual.

## Fluxo do usuário

```text
Usuário abre /verificado-pagamento
         |
    Tem username? ──Sim──> Gera PIX normalmente
         |
        Não
         |
    Exibe formulário inline:
    "Defina seu @username para continuar"
    [ @__________ ]  [Salvar e continuar]
         |
    Salva no banco
         |
    Gera PIX automaticamente
```

## Detalhes técnicos

- O hook `useUsernameValidation` (já existente em `src/hooks/useUsernameValidation.tsx`) cuida de validação de formato (3-12 chars, lowercase, etc.) e verificação de disponibilidade via `supabase.rpc('is_username_available')`
- Após salvar o username, a função `createPayment` é chamada novamente e desta vez encontra o username, prosseguindo para gerar o PIX
- O input usa debounce visual (feedback ao digitar) para mostrar se está disponível ou não
