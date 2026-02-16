

# Ajustar Dialog de Detalhes para Mobile

## Problema
O modal de "Detalhes" do pagamento pendente nao esta centralizado corretamente no mobile. Os botoes do carousel e o tamanho do dialog precisam de ajustes para telas pequenas.

## Alteracoes

### Arquivo: `src/components/sellItems/PendingPaymentCard.tsx`

1. **Ajustar classe do DialogContent** (linha 135): Trocar `sm:max-w-md` por `w-[calc(100%-2rem)] max-w-md mx-auto` para garantir margens laterais no mobile

2. **Corrigir botoes do Carousel** (linhas 157-158): Ajustar posicionamento dos botoes de navegacao para ficarem dentro da area visivel no mobile, usando classes como `left-1 right-1` ao inves de `left-2 right-2`, e adicionando `z-10`

3. **Ajustar padding interno**: Garantir que o conteudo do dialog tenha padding adequado para mobile com `p-4`

### Detalhes tecnicos

- A classe base do `DialogContent` em `dialog.tsx` ja usa `w-[calc(100%-2rem)] max-w-sm` - o override `sm:max-w-md` no PendingPaymentCard esta correto mas precisa manter a largura base responsiva
- Os botoes do carousel (`CarouselPrevious`/`CarouselNext`) possuem posicionamento absoluto que pode causar overflow - ajustar para ficar dentro do container
- Adicionar `overflow-hidden` no container do carousel para evitar que elementos vazem

