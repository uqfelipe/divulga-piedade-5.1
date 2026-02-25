

## Adicionar campo obrigatorio de cidade no formulario de criacao de comercio

### O que sera feito
Ao criar uma loja em `/gerenciar-loja`, o usuario sera obrigado a selecionar pelo menos uma cidade (Piedade de Caratinga, Caratinga, Pederneira) logo abaixo do campo de categoria. O campo usara o mesmo componente `CityMultiSelect` ja existente no app.

### Mudancas

**1. `src/components/manage-store/CreateStoreForm.tsx`**
- Importar o componente `CityMultiSelect`
- Adicionar estado `selectedCities` (array de strings)
- Inserir o campo de selecao de cidade logo abaixo do campo "Categoria", dentro do card "Informacoes basicas"
- Adicionar validacao: o botao "Criar minha loja" fica desabilitado se nenhuma cidade estiver selecionada
- No `handleSubmit`, enviar `address_city` como o valor selecionado (primeira cidade ou todas concatenadas, dependendo do campo `address_city` que e `text`)

**2. Armazenamento**
- O campo `address_city` em `business_profiles` e do tipo `text`, entao as cidades selecionadas serao salvas como texto separado por virgula (ex: "Piedade de Caratinga, Caratinga")
- Isso mantem compatibilidade com o campo existente sem necessidade de migracao

### Detalhes tecnicos

```
CreateStoreForm.tsx
├── import CityMultiSelect
├── const [selectedCities, setSelectedCities] = useState<string[]>([])
├── Abaixo do Select de categoria:
│   └── <CityMultiSelect value={selectedCities} onChange={...} error={...} />
├── Botao desabilitado se selectedCities.length === 0
└── handleSubmit: address_city = selectedCities.join(", ")
```

- O `CityMultiSelect` ja possui validacao visual de erro embutida
- A validacao impede selecao vazia (mesmo padrao usado no perfil)

