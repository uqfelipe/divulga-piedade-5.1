
# Preview do Perfil Público na Página de Edição do Motorista

## O que será feito

Adicionar um botão "Pré-visualizar perfil" na página `/driver/:driverId/edit` que abre um drawer (painel deslizante de baixo para cima) mostrando exatamente como o perfil público aparecerá para os clientes — usando os dados do formulário atual, em tempo real, sem precisar salvar antes.

## Por que drawer e não modal ou nova aba

- O conteúdo do perfil (banner, avatar, bio, veículo) é vertical e longo — um drawer de altura total é o formato mais natural no mobile
- O motorista pode fechar e continuar editando sem perder o estado do formulário
- Evita abrir nova aba (que mostraria os dados salvos, não os dados sendo editados)

## Componente de Preview

Será criado um componente interno `DriverProfilePreview` dentro de `DriverEditProfile.tsx` (sem criar arquivo novo, para manter tudo coeso). Ele renderiza os mesmos elementos visuais do perfil público:

**Seção 1 — Header (espelho do `DriverProfileHeader`):**
- Banner com overlay de gradiente
- Avatar sobreposto ao banner (estilo idêntico)
- Nome do motorista
- Estrelas (nota fixa como "Seu perfil — sem avaliações ainda" se ainda não tiver nota)

**Seção 2 — Bio (espelho do `DriverVehicleInfo`):**
- Caixa de bio com texto colapsável (se houver bio)
- Badges: disponibilidade e localização (bairro/cidade)

**Seção 3 — Veículo (espelho do `DriverVehicleInfo`):**
- Foto do veículo (se houver)
- Grid com tipo, marca, modelo, cor e ano

**Nota de rodapé:**
- Banner informativo cinza: "Esta é uma prévia. Os dados só serão publicados após salvar."

## Onde fica o botão

No header sticky da página de edição, ao lado do botão voltar:

```
← Editar meu perfil          [👁 Prévia]
```

Ou, alternativamente, antes do botão "Salvar Alterações" no final da página — ambos são boas posições. Será colocado **nos dois lugares**: um ícone pequeno no header e um botão outline completo logo acima do botão salvar.

## Mapeamento de dados do formulário para o preview

| Campo no formulário | Exibido no preview como |
|---|---|
| `form.cover_image` | Banner de capa |
| `form.avatar_url` | Avatar circular |
| `form.name` | Nome do motorista |
| `form.bio` | Caixa de bio |
| `form.neighborhood` + `form.city` | Linha de localização |
| `form.vehicle_type` | Tipo de veículo com ícone |
| `form.vehicle_brand` | Marca |
| `form.vehicle_model` | Modelo |
| `form.vehicle_color` | Cor |
| `form.vehicle_year` | Ano |
| `form.vehicle_photo` | Foto do veículo |
| `form.whatsapp` | Botão WhatsApp (desativado no preview) |
| `form.phone` | Botão Ligar (desativado no preview) |

## Arquivo alterado

Apenas **`src/pages/DriverEditProfile.tsx`** — nenhum outro arquivo precisa ser tocado.

## Detalhes de implementação

```tsx
// Estado adicionado
const [showPreview, setShowPreview] = useState(false);

// Componente de preview (dentro do mesmo arquivo)
const vehicleTypeMap = {
  car: { label: 'Carro', icon: Car },
  motorcycle: { label: 'Moto', icon: Bike },
  truck: { label: 'Caminhão', icon: Truck },
  van: { label: 'Van', icon: Bus },
};

// Drawer usando Vaul (já instalado no projeto)
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
```

O `Vaul` (drawer) já está instalado como dependência e disponível via `@/components/ui/drawer`. Será usado com `snapPoints` para abrir em tela quase-cheia (90% da altura) no mobile.

## Ícones novos necessários

Serão importados do `lucide-react` (já instalado):
- `Eye` — botão de pré-visualizar
- `Bike`, `Truck`, `Bus` — ícones de veículos (mesmos usados em `DriverVehicleInfo`)
- `MapPin`, `CheckCircle`, `Phone`, `MessageCircle` — detalhes do perfil
- `Star` — avaliação

## UX final

1. Motorista edita nome, troca foto, preenche bio
2. Clica em "Prévia" (header ou botão acima do salvar)
3. Drawer desliza de baixo para cima mostrando o perfil exatamente como os clientes vão ver
4. Banner amarelo no topo do drawer: "Prévia — dados não salvos ainda"
5. Botões de contato aparecem mas estão desabilitados com tooltip "Salve para ativar"
6. Fecha o drawer → continua editando → salva quando satisfeito
