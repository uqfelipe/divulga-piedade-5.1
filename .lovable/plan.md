
# Redirecionar "Ver todos" para /horarios-onibus

## Alteracao

Arquivo: `src/components/home/HomeBusScheduleSection.tsx`

- Linha 87: Trocar o link de `/essencial` para `/horarios-onibus`
- Isso faz com que ao clicar em "Ver todos" na secao de Horarios de Onibus da Home, o usuario seja levado diretamente para a pagina dedicada de horarios

## Escopo

Apenas 1 linha alterada em 1 arquivo. A rota `/horarios-onibus` ja existe e renderiza o componente `BusSchedules`.
