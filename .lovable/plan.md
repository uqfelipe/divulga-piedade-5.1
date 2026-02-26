
Objetivo: corrigir o contador “Meus Anúncios” na tela `/sell-items` para não considerar pagamento do Selo Verificado como anúncio pendente.

Diagnóstico já confirmado:
- O badge numérico do card “Meus Anúncios” vem de `src/hooks/usePendingPaymentsCount.tsx`.
- Esse hook hoje faz `HEAD count` em `sell_item_payments` com `status = pending`, sem filtrar tipo.
- Nos logs de rede, existe pagamento pendente com `sell_item_data.type = "verified_badge"` para o usuário, então ele entra no contador e gera o número incorreto.

Implementação proposta:
1) Ajustar `src/hooks/usePendingPaymentsCount.tsx`
- Trocar a consulta de `head: true` por leitura mínima de dados (`id`, `sell_item_data`) dos pendentes do usuário.
- Filtrar no cliente removendo tipos de serviço que não são anúncio de item:
  - `verified_badge`
  - `promotion_ad`
  - `business_renewal`
- Calcular o count final apenas dos pagamentos de anúncio.
- Manter fallback seguro: em erro, `setCount(0)`.

2) Manter consistência com a regra já aplicada em `/my-sell-items`
- Garantir que a mesma lógica de exclusão de tipos de serviço seja usada para o número do badge, evitando divergência entre lista e contador.

Validação (E2E):
1. Logar com o usuário afetado.
2. Ir em Perfil → “Obter Verificado” (gerar/retomar pagamento pendente).
3. Voltar para `/sell-items`:
   - O badge em “Meus Anúncios” não deve contar esse pagamento de selo.
4. Ir em `/my-sell-items`:
   - Não deve aparecer card “Anúncio sem título” relacionado ao selo.
5. Criar um anúncio normal e parar no pagamento pendente:
   - O badge deve voltar a mostrar contagem correta para anúncio real.

Impacto esperado:
- Correção visual imediata do número no card “Meus Anúncios”.
- Separação correta entre pagamentos de serviço (selo/renovação/promoção) e pagamentos de anúncios.
- Sem necessidade de migração de banco.
