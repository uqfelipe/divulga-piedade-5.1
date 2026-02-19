

# Anuncios Gratuitos - Interruptor no Admin

## Resumo
Adicionar uma opcao nas configuracoes do administrador para permitir que todos os usuarios publiquem anuncios gratuitamente, sem precisar pagar a taxa e sem precisar ter o selo verificado.

## Alteracoes

### 1. Banco de Dados
Adicionar a coluna `free_listings_enabled` (boolean, default false) na tabela `app_settings`.

### 2. Admin Settings (src/components/admin/AdminSettings.tsx)
Adicionar um novo card "Anuncios" com um Switch para "Anuncios Gratuitos". Quando ativado, qualquer usuario pode publicar sem pagar. Incluir o novo campo no `handleSave`.

### 3. Pagina de Criacao de Anuncio (src/pages/CreateSellItem.tsx)
Na logica de submissao (linha 276), alem de verificar `is_verified`, `isAdmin` e `isModerator`, tambem consultar `app_settings.free_listings_enabled`. Se estiver ativo, publicar diretamente sem redirecionar para pagamento.

A consulta ao `app_settings` sera feita uma vez ao carregar a pagina, usando um `useEffect` para buscar o valor de `free_listings_enabled`.

### Detalhes Tecnicos

**Migracao SQL:**
```sql
ALTER TABLE app_settings
ADD COLUMN free_listings_enabled boolean NOT NULL DEFAULT false;
```

**Logica de decisao na criacao do anuncio (linha ~276):**
```
if (profile?.is_verified || isAdmin || isModerator || freeListingsEnabled) {
  // publicar direto sem taxa
} else {
  // redirecionar para pagamento
}
```

**Fluxo:**

1. Admin ativa o interruptor em /admin > Config
2. O valor `free_listings_enabled = true` e salvo na tabela `app_settings`
3. Ao criar anuncio, o sistema consulta `app_settings` e, se `free_listings_enabled` for true, pula a etapa de pagamento para todos os usuarios

