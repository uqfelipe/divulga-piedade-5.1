

## Correção: Modal WhatsApp com mesmo estilo do "Excluir anúncio"

### Problema
O modal do WhatsApp usa o componente `Dialog` do Radix que não centraliza bem no mobile. O alerta de "Excluir anúncio" usa o componente `ElegantAlert` que tem posicionamento perfeito.

### Solução
Substituir o `Dialog` do Radix por um modal customizado usando `framer-motion` + `AnimatePresence`, com o mesmo padrão de posicionamento do `ElegantAlert`:
- `fixed left-4 right-4 top-1/2 -translate-y-1/2 mx-auto max-w-sm`

### Arquivo modificado: `src/pages/Login.tsx`

1. Remover imports do `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`
2. Adicionar imports de `AnimatePresence` do framer-motion e `X` do lucide-react
3. Substituir o bloco `<Dialog>...</Dialog>` por um modal customizado composto de:
   - Backdrop com `fixed inset-0 z-50 bg-black/60 backdrop-blur-sm` (igual ao ElegantAlert)
   - Container com `fixed left-4 right-4 top-1/2 z-50 mx-auto max-w-sm -translate-y-1/2` (igual ao ElegantAlert)
   - Card interno com `rounded-2xl border bg-background shadow-2xl` (igual ao ElegantAlert)
   - Botao X para fechar no canto superior direito
   - Header com icone do WhatsApp e titulo "Login via WhatsApp"
   - Conteudo: componente `WhatsAppLoginForm`
4. Manter o mesmo estado `whatsappOpen` e `setWhatsappOpen`

### Resultado esperado
O modal ficara centralizado e com margens laterais iguais no mobile, identico ao posicionamento do alerta "Excluir anúncio".

