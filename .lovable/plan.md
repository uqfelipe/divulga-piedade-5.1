

# Redesign da Tela de Login (estilo Patreon)

Redesenhar a tela de login para ter um layout limpo, centralizado e minimalista, inspirado na imagem de referencia.

## Layout desejado

```text
        [Logo Divulga Piedade]

      Entrar ou criar conta

      [    Email input     ]

      [    Continuar       ]

              ou

      [Continue com Google ]
      [Continue com Apple  ]

      Precisa de ajuda?

   Ao entrar, voce concorda com
   os Termos e Politica de Privacidade.
```

## Alteracoes

### 1. `src/pages/Login.tsx`
- Remover o layout split (lado esquerdo visual + lado direito formulario)
- Substituir por layout centralizado simples com fundo branco/background
- Adicionar logo "Divulga Piedade" no topo centralizado
- Titulo "Entrar ou criar conta" abaixo do logo
- Remover Card wrapper, animacoes complexas, background image, elementos decorativos
- Adicionar texto de termos no rodape com links para `/termos-de-uso` e `/politica-de-privacidade`
- Remover link separado de "Cadastre-se" (o fluxo e unificado)

### 2. `src/components/auth/EmailLoginForm.tsx`
- Reorganizar a ordem: Email primeiro, botao "Continuar", separador "ou", depois botoes sociais
- Remover campos de senha, checkbox "lembrar dados" e link "esqueceu a senha" da tela inicial (o email sera validado primeiro, como no Patreon)
- Simplificar: campo email + botao "Continuar" + separador + sociais
- Manter a logica de login com email/senha mas em um segundo passo (mostrar campo senha apos digitar email e clicar continuar)

### 3. `src/components/auth/SocialLoginButtons.tsx`
- Alterar texto dos botoes de "Entrar com" para "Continuar com"
- Manter estilo outline limpo

## Fluxo de dois passos
1. Usuario digita email e clica "Continuar" -> campo de senha aparece
2. Ou clica em um botao social para login direto

## Arquivos editados
- `src/pages/Login.tsx`
- `src/components/auth/EmailLoginForm.tsx`
- `src/components/auth/SocialLoginButtons.tsx`

