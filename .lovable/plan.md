

# Usar fonte Inter na pagina de Login

## O que muda

A unica alteracao necessaria e no titulo/logo "Divulga Piedade" na pagina de login, que atualmente usa `font-playfair` (Playfair Display, uma fonte serifada). Vamos trocar para `font-sans` (Inter), que ja esta configurada como fonte padrao do projeto.

- Gotham e uma fonte paga e nao esta disponivel no Google Fonts, entao usaremos **Inter**, que tem um estilo geometrico moderno muito parecido com Gotham.

## Alteracao tecnica

### `src/pages/Login.tsx`
- Linha 40: trocar `font-playfair` por `font-sans` na classe do h1 do logo
- Ajustar o peso para `font-extrabold` e remover `italic` para combinar melhor com o estilo geometrico da Inter

