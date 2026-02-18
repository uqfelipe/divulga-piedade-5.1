

## Melhorar o card "Obter Verificado" no Perfil

### O que muda

O card "Obter Verificado" sera redesenhado com um visual premium e listara os beneficios do selo.

### Alteracoes

**Arquivo: `src/pages/Profile.tsx` (linhas 305-322)**

Substituir o card atual por um novo com:

- **Visual premium**: Gradiente dourado/amber (`from-amber-400 via-amber-500 to-orange-500`) no lugar do gradiente primary atual
- **Secao de beneficios**: Uma area com fundo semi-transparente (`bg-black/10`) listando 3 beneficios:
  - Publicar anuncios sem pagar taxa
  - Editar publicacoes depois de postadas
  - Alterar todas as informacoes do anuncio
- **Layout**: Header com icone e titulo na parte superior, beneficios na parte inferior separados visualmente
- **Bullets**: Pequenos circulos brancos como marcadores de lista

### Resultado

O card tera um visual mais atraente e informativo, incentivando usuarios a adquirir o selo ao mostrar claramente as vantagens.

### Detalhes tecnicos

No `src/pages/Profile.tsx`, o bloco do card (linhas 305-322) sera substituido por:

```tsx
{!isVerified && (
  <button 
    onClick={() => navigate('/verificado-pagamento')}
    className="w-full mb-6 bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] text-left"
  >
    <div className="p-4 pb-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-white text-sm">Obter Selo Verificado</p>
          <p className="text-[11px] text-white/80">Destaque-se na plataforma</p>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 text-white/70" />
    </div>
    <div className="bg-black/10 px-4 py-2.5 flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <div className="w-1 h-1 rounded-full bg-white/80" />
        <p className="text-[11px] text-white/90">Publicar anuncios sem pagar taxa</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-1 h-1 rounded-full bg-white/80" />
        <p className="text-[11px] text-white/90">Editar publicacoes depois de postadas</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-1 h-1 rounded-full bg-white/80" />
        <p className="text-[11px] text-white/90">Alterar todas as informacoes do anuncio</p>
      </div>
    </div>
  </button>
)}
```

