

## Trocar o modal do WhatsApp para usar ElegantAlert

### Problema atual
O aviso de seguranca ao clicar em "Chamar WhatsApp" usa o componente `Dialog` padrao do Radix, que fica cortado e visualmente diferente dos outros alertas da tela (como "Marcar como Vendido", "Excluir", "Ocultar"), que usam o componente `ElegantAlert`.

### Solucao
Substituir o `Dialog` do WhatsApp pelo `ElegantAlert`, mantendo o mesmo visual bonito e consistente dos outros alertas.

Como o `ElegantAlert` aceita apenas texto simples no campo `message`, a mensagem sera adaptada para um texto corrido que mantem todas as informacoes importantes do aviso de seguranca.

### Alteracoes

**Arquivo: `src/components/sellItems/SellItemCard.tsx`**

1. Remover o bloco `<Dialog>` do WhatsApp (linhas 533-572) e substituir por um `<ElegantAlert>` com:
   - `type="warning"`
   - `title="Aviso de Seguranca"`
   - `message` com o texto resumido: "A Divulga Piedade e apenas uma plataforma de divulgacao. Nao nos responsabilizamos por transacoes entre usuarios. Todas as negociacoes sao de responsabilidade exclusiva do comprador e vendedor. Em caso de duvida, nao prossiga com a negociacao!"
   - `confirmText="Prosseguir para WhatsApp"`
   - `cancelText="Cancelar"`
   - `onConfirm={proceedToWhatsApp}`

2. Remover os imports de `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter` caso nao sejam mais usados neste arquivo.

O resultado sera um alerta identico ao de "Marcar como Vendido" -- centralizado no topo, com animacao, icone de alerta e botoes estilizados.

