
## Correção: Modal do WhatsApp no Mobile

### Problema
O modal do WhatsApp está cortado no lado direito em telas mobile. Isso acontece porque classes extras (`w-[90vw] left-[50%] top-[50%]`) foram adicionadas ao `DialogContent` no Login.tsx, conflitando com os estilos base do componente que já possui centralização (`left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%]`) e largura responsiva (`w-[calc(100%-2rem)] max-w-sm`).

### Solução
Remover as classes extras do `DialogContent` no `src/pages/Login.tsx`, deixando apenas `max-w-sm` que já é o padrão do componente base.

### Arquivo modificado
**`src/pages/Login.tsx`** - Linha ~202:
- De: `className="w-[90vw] max-w-sm left-[50%] top-[50%]"`
- Para: remover o `className` completamente (os estilos padrão do componente Dialog já garantem centralização e responsividade)
