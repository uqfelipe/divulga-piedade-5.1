

# Adicionar Upload de Fotos e Email ao Formulario de Motorista

## Resumo

Substituir o campo de texto "URL do Avatar" por uploads reais de imagem (foto de perfil, foto do veiculo e banner), e adicionar campo de email. As imagens serao enviadas ao bucket `driver-documents` do Supabase Storage com compressao automatica.

## Alteracoes

### 1. Migracao de banco de dados
- Adicionar coluna `cover_image` (text, nullable) na tabela `drivers` para armazenar o banner/capa do motorista.
- A coluna `vehicle_photo` e `acesso_email` ja existem na tabela.

### 2. Modificar `src/pages/AdminDriverForm.tsx`

**Novos campos no formulario:**
- **Foto de Perfil**: Botao de upload com preview circular (usando o bucket `driver-documents`, preset `avatar`)
- **Foto do Veiculo**: Botao de upload com preview retangular (preset `post`)
- **Banner/Capa**: Botao de upload com preview largo (preset `cover`)
- **Email**: Campo de texto simples

**Substituicoes:**
- Remover o campo "URL do Avatar" (input de texto)
- Adicionar 3 secoes de upload com preview de imagem, icone de camera/upload e indicador de carregamento
- Adicionar campo "Email" no grid junto com WhatsApp e Telefone

**Logica de upload:**
- Usar a funcao `uploadImageToSupabase` ja existente em `src/utils/imageUpload.ts`
- Bucket: `driver-documents`
- Cada upload mostra um spinner enquanto envia e exibe a preview ao concluir
- Os campos `avatar_url`, `vehicle_photo` e `cover_image` no formulario sao atualizados com a URL publica retornada

**Interface do formulario (novo campo `acesso_email`):**
- Adicionar `acesso_email` e `vehicle_photo` e `cover_image` ao type `DriverForm`
- Incluir esses campos no payload de salvamento

### Detalhes tecnicos

- O bucket `driver-documents` ja existe e eh publico
- A compressao de imagem usa os presets existentes: `avatar` (512x512), `post` (1200x1200 para veiculo), `cover` (1920x1080 para banner)
- O upload eh feito via `uploadImageToSupabase(file, 'driver-documents', 'drivers', preset)`
- Cada secao de upload tera: estado de loading individual, preview da imagem atual, botao para trocar a imagem
- O formulario salva as URLs no banco normalmente como campos de texto

