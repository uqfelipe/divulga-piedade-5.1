
# Adicionar Foto do Veiculo ao Perfil do Motorista

## O que sera feito
Adicionar a foto do veiculo (`vehicle_photo`) ao lado esquerdo do avatar do motorista no header do perfil, conforme indicado na imagem de referencia.

## Alteracao

### `src/components/drivers/profile/DriverProfileHeader.tsx`
- Mudar o layout da area do avatar para exibir a foto do veiculo a esquerda e o avatar do motorista ao centro/direita
- A foto do veiculo sera exibida em um circulo menor, posicionada a esquerda e levemente abaixo do banner
- Ao clicar na foto do veiculo, abrir o lightbox com a imagem do veiculo
- Se o motorista nao tiver foto do veiculo, nao exibir nada naquela posicao
- O lightbox sera atualizado para suportar ambas as imagens (veiculo e avatar)

### Detalhes tecnicos
- Usar `driver.vehicle_photo` para a imagem do veiculo
- Posicionar com flexbox: foto do veiculo a esquerda, avatar ao centro
- A foto do veiculo tera tamanho menor (~20x20 / w-20 h-20) com borda e sombra similar ao avatar
- Adicionar estado separado para controlar qual imagem abrir no lightbox
