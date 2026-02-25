

# Selecao de Cidade Obrigatoria no Cadastro e Primeiro Acesso Social

## Resumo

Adicionar uma selecao obrigatoria de cidades (multi-select) durante o cadastro por e-mail e no primeiro acesso via Google/iCloud. As opcoes sao: **Piedade de Caratinga**, **Caratinga** e **Pederneira**. O usuario pode selecionar uma ou mais cidades. Para logins sociais, ao detectar que o perfil esta incompleto (sem telefone, sem foto ou sem cidade), o usuario sera redirecionado para uma tela de completar perfil.

## Alteracoes

### 1. Banco de dados - Nenhuma migracao necessaria

O campo `city` (text) na tabela `profiles` ja existe. As cidades selecionadas serao armazenadas como texto separado por virgula (ex: `"Piedade de Caratinga, Caratinga"`). Isso mantem compatibilidade total com todo o codigo existente que usa `profile.city`.

### 2. `src/components/auth/EmailLoginForm.tsx` - Adicionar selecao de cidades

- Adicionar um campo de multi-select com checkboxes para as 3 cidades no modo "register"
- As cidades ficam em um array constante: `["Piedade de Caratinga", "Caratinga", "Pederneira"]`
- Estado: `selectedCities: string[]`
- Validacao: pelo menos 1 cidade selecionada
- Visual: checkboxes estilizados com `@radix-ui/react-checkbox` (ja instalado)
- As cidades selecionadas sao passadas como metadados no `signUp` via `user_metadata.city`
- Atualizar a chamada `signUpWithEmail` para aceitar um parametro `city` e incluir nos metadados

### 3. `src/contexts/AuthContext.tsx` - Passar cidade nos metadados de signup

- Atualizar `signUpWithEmail` para aceitar o parametro opcional `city: string`
- Incluir `city` no objeto `metadata` passado ao `supabase.auth.signUp`
- O trigger `handle_new_user` no banco ja faz upsert do perfil, mas nao lida com `city`. Precisamos atualizar o trigger.

### 4. Trigger `handle_new_user` - Atualizar para salvar cidade

- Adicionar o campo `city` ao INSERT do trigger, lendo de `new.raw_user_meta_data->>'city'`
- No ON CONFLICT, manter a logica de nao sobrescrever se ja existir (CASE WHEN ... IS NULL)

### 5. Nova pagina `src/pages/CompleteSocialProfile.tsx` - Completar perfil social

Pagina exibida para usuarios de login social que ainda nao tem telefone, foto ou cidade preenchidos. Campos:

- **Foto de perfil** (se nao tiver `avatar_url`) - upload com camera
- **Telefone/WhatsApp** (obrigatorio se nao preenchido) - input com mascara
- **Cidades** (obrigatorio) - multi-select com checkboxes
- Botao "Salvar e Continuar"

Ao salvar, atualiza o perfil no Supabase e redireciona para a home.

### 6. `src/routes/index.tsx` - Adicionar rota

- Adicionar rota `/complete-social-profile` como ProtectedRoute
- Importar `CompleteSocialProfile` via lazy loading

### 7. `src/contexts/AuthContext.tsx` - Redirecionar apos login social

- Apos o bridge completar com sucesso (dentro do `callBridge`), verificar se o perfil do usuario esta completo (tem whatsapp e city)
- Se incompleto, fazer `navigate('/complete-social-profile')` automaticamente
- A verificacao sera feita consultando o perfil no Supabase logo apos o bridge

### 8. Componente reutilizavel `src/components/auth/CityMultiSelect.tsx`

Componente de multi-select de cidades reutilizado tanto no `EmailLoginForm` quanto no `CompleteSocialProfile`:

- Lista de checkboxes com as 3 cidades
- Prop `value: string[]` e `onChange: (cities: string[]) => void`
- Visual consistente com o design system (checkboxes Radix, labels, espacamento 8pt)

## Fluxo do usuario

### Cadastro por e-mail:
```text
Tela de Login -> Modo "Criar conta"
  -> Foto (obrigatoria)
  -> Nome
  -> Selecionar cidades (checkboxes, min 1)
  -> E-mail
  -> Senha
  -> "Criar conta"
  -> Verificar e-mail
```

### Login social (primeira vez):
```text
Login Google/Apple -> Auth0 Bridge -> Sessao criada
  -> Verificar perfil: falta telefone/foto/cidade?
    -> SIM: Redirecionar para /complete-social-profile
      -> Preencher campos faltantes
      -> "Salvar e Continuar" -> Home
    -> NAO: Home (normal)
```

## Detalhes tecnicos

### Armazenamento no banco
- Campo `city` (text) recebe as cidades selecionadas separadas por virgula
- Exemplo: `"Piedade de Caratinga, Caratinga"`
- Funcoes existentes como `isSellProfileComplete` e `isGameProfileComplete` continuam funcionando pois verificam `hasValue(profile.city)`

### Trigger atualizado
```sql
ALTER FUNCTION public.handle_new_user() ...
-- Adiciona:
city = NULLIF(TRIM(new.raw_user_meta_data->>'city'), '')
-- No ON CONFLICT:
city = CASE 
  WHEN profiles.city IS NULL AND EXCLUDED.city IS NOT NULL 
  THEN EXCLUDED.city 
  ELSE profiles.city 
END
```

### Verificacao de perfil social incompleto
```typescript
// Apos bridge, buscar perfil
const { data: profileData } = await supabase
  .from('profiles')
  .select('whatsapp, city, avatar_url')
  .eq('id', userId)
  .maybeSingle();

const needsCompletion = !profileData?.whatsapp || !profileData?.city;
const needsAvatar = !profileData?.avatar_url;

if (needsCompletion || needsAvatar) {
  navigate('/complete-social-profile');
}
```

## Arquivos alterados

| Arquivo | Tipo |
|---------|------|
| `src/components/auth/CityMultiSelect.tsx` | Novo componente |
| `src/components/auth/EmailLoginForm.tsx` | Adicionar selecao de cidades |
| `src/contexts/AuthContext.tsx` | Parametro city no signup + redirect social |
| `src/pages/CompleteSocialProfile.tsx` | Nova pagina |
| `src/routes/index.tsx` | Nova rota |
| Trigger `handle_new_user` | Migracao SQL |

Total: 5 arquivos + 1 migracao SQL

