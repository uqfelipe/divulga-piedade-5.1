
# Exibir Prompt Nativo de Instalacao do Chrome

## Problema

O codigo atual intercepta o evento `beforeinstallprompt` com `e.preventDefault()`, o que bloqueia o Chrome de exibir automaticamente o prompt nativo de instalacao (aquele bottom sheet "Adicionar a tela inicial" que aparece no screenshot de referencia). Em vez disso, mostra um modal customizado que depende do estado interno do React.

## Solucao

Permitir que o Chrome exiba seu prompt nativo automaticamente, removendo o `e.preventDefault()`. O prompt customizado sera mantido apenas como fallback para iOS (que nao suporta `beforeinstallprompt`).

## Alteracoes

### 1. `src/hooks/pwa/useInstallPrompt.ts`

- Remover `e.preventDefault()` do handler `beforeinstallprompt` para que o Chrome mostre o prompt nativo automaticamente
- Ainda capturar o evento deferred para uso futuro (botao manual de instalar)
- Manter toda a logica de iOS intacta

### 2. `src/components/pwa/InstallPrompt.tsx`

- Condicionar o prompt customizado para aparecer **apenas no iOS** (onde nao existe prompt nativo)
- No Android/Chrome, o prompt nativo do navegador ja cuida de tudo automaticamente
- Manter o guia passo-a-passo do iOS com as instrucoes de Safari

## Como funciona

Quando o usuario acessa o site no Chrome (Android/Desktop):
1. O navegador detecta que o site e um PWA valido (manifest + service worker)
2. O Chrome exibe automaticamente o bottom sheet nativo "Adicionar a tela inicial" com as opcoes "Instalar" e "Criar atalho"
3. Nenhum codigo customizado necessario - o navegador faz tudo

Quando o usuario acessa no Safari (iOS):
1. O prompt customizado aparece com instrucoes de como adicionar a tela inicial manualmente
2. Comportamento atual mantido

## Arquivos Modificados

| Arquivo | Alteracao |
|---------|-----------|
| `src/hooks/pwa/useInstallPrompt.ts` | Remover `e.preventDefault()` do handler |
| `src/components/pwa/InstallPrompt.tsx` | Mostrar prompt customizado apenas no iOS |
