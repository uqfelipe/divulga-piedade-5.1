
# Aprovacao Manual de Comercios

## Resumo
Adicionar um sistema de aprovacao manual para comercios. Nenhum comercio aparecera para os usuarios do aplicativo ate que um administrador o aprove no painel. Mesmo que o comercio esteja pago e configurado, sem aprovacao ele permanece invisivel.

## Alteracoes

### 1. Banco de Dados

**Adicionar coluna `aprovado` na tabela `business_profiles`:**
- Tipo: `boolean`, default `false`
- Comercios novos nascem como nao aprovados

**Atualizar a view `business_profiles_public`:**
- Adicionar filtro `AND aprovado = true` na clausula WHERE
- Isso garante que comercios nao aprovados nunca aparecem nas consultas publicas (home, lista de comercios, perfil publico, busca, etc.)

### 2. Painel Admin - Lista de Comercios (`src/components/admin/AdminBusinesses.tsx`)

- Incluir campo `aprovado` na query de busca
- Adicionar coluna "Aprovado" na tabela com um Badge (Aprovado/Pendente)
- Adicionar botao de toggle (interruptor) para aprovar/reprovar cada comercio
- Usar icone de CheckCircle/XCircle para o botao de acao

### 3. Impacto no Aplicativo

Como todas as consultas publicas ja usam a view `business_profiles_public`, a filtragem sera automatica em:
- Pagina inicial (BusinessSection)
- Lista de todos os comercios (AllBusinesses)
- Perfil do comercio (useBusinessProfile)
- Detalhes do produto (ProductDetail)
- Carrinho (CartDrawer)

O dono do comercio continuara vendo seu proprio comercio na area "Gerenciar Loja" (que usa `business_profiles` diretamente com RLS de owner).

## Detalhes Tecnicos

**Migracao SQL:**
```sql
-- Adicionar coluna aprovado
ALTER TABLE business_profiles ADD COLUMN aprovado boolean NOT NULL DEFAULT false;

-- Recriar a view publica com o novo filtro
DROP VIEW IF EXISTS public.business_profiles_public CASCADE;

CREATE VIEW public.business_profiles_public
WITH (security_invoker = true) AS
SELECT ... -- mesmas colunas atuais
FROM public.business_profiles
WHERE (oculto IS NULL OR oculto = false)
  AND (data_expirar IS NULL OR data_expirar >= CURRENT_TIMESTAMP)
  AND aprovado = true;
```

**AdminBusinesses - Toggle de aprovacao:**
```tsx
// Novo botao na coluna de acoes
<Button onClick={() => toggleApproval(b.business_id, !b.aprovado)}>
  {b.aprovado ? <XCircle /> : <CheckCircle />}
</Button>
```

**Comercios existentes:** A migracao usara `DEFAULT false`, entao todos os comercios existentes ficam como "nao aprovados". Sera necessario aprovar manualmente os comercios ja existentes no painel, OU podemos definir `DEFAULT true` para manter os existentes visiveis e so exigir aprovacao para novos. A escolha recomendada e usar `UPDATE business_profiles SET aprovado = true` apos a migracao para nao quebrar comercios ja ativos.
