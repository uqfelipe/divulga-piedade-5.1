
import React, { useEffect, useState, memo } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { ExternalLink } from 'lucide-react';
import { logger } from '@/utils/logger';

// Tipo para os anúncios vindos do banco de dados
interface Advertisement {
  id: number;
  title: string;
  image_url: string;
  redirect_url: string;
  active: boolean;
  weight: number;
}

// Usando memo para evitar re-renderizações desnecessárias
const RandomAdvertisement = memo(() => {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const fetchRandomAdvertisement = async () => {
    setLoading(true);
    try {
      // Buscar anúncios ativos
      const { data, error } = await supabase
        .from('advertisements')
        .select('id, title, image_url, redirect_url, weight, active')
        .eq('active', true)
        .order('weight', { ascending: false })
        .limit(10);

      if (error) {
        throw error;
      }

      if (data && data.length > 0) {
        setAdvertisements(data);
        
        // Incrementar visualizações do primeiro anúncio
        setTimeout(async () => {
          try {
            await supabase.rpc('increment_ad_views', { ad_id: data[0].id });
          } catch (err) {
            logger.error('Erro ao incrementar visualizações:', err);
          }
        }, 1000);
      } else {
        setError("Nenhum anúncio disponível");
      }
    } catch (err) {
      logger.error('Erro ao buscar anúncio:', err);
      setError("Falha ao carregar anúncio");
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = (direction: number) => {
    const newIndex = currentIndex + direction;
    
    if (newIndex >= 0 && newIndex < advertisements.length) {
      setCurrentIndex(newIndex);
      setImageLoaded(false);
      
      // Incrementar visualizações do novo anúncio
      setTimeout(async () => {
        try {
          await supabase.rpc('increment_ad_views', { ad_id: advertisements[newIndex].id });
        } catch (err) {
          logger.error('Erro ao incrementar visualizações:', err);
        }
      }, 1000);
    }
  };

  // Usar useEffect com lista de dependências vazia para executar apenas uma vez
  useEffect(() => {
    // Adiar o carregamento do anúncio para priorizar o conteúdo principal
    const timer = setTimeout(fetchRandomAdvertisement, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleAdClick = async () => {
    const advertisement = advertisements[currentIndex];
    if (advertisement && advertisement.redirect_url) {
      // Registrar o clique no anúncio de forma não-bloqueante
      setTimeout(async () => {
        try {
          await supabase.rpc('increment_ad_clicks', { ad_id: advertisement.id });
        } catch (err) {
          logger.error('Erro ao registrar clique:', err);
        }
      }, 0);
      
      // Abrir o link do anúncio em uma nova aba
      window.open(advertisement.redirect_url, '_blank');
    }
  };

  if (loading) {
    return (
      <section className="mb-8 mt-4" style={{ minHeight: '200px' }}>
        <Skeleton className="h-44 w-full rounded-xl" />
      </section>
    );
  }

  if (error || advertisements.length === 0) {
    return null;
  }

  const currentAdvertisement = advertisements[currentIndex];

  return (
    <section className="mb-8 mt-4">
      <div className="relative">
        <motion.div 
          className="rounded-xl overflow-hidden shadow-sm h-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(e, { offset, velocity }) => {
            const swipe = Math.abs(offset.x) * velocity.x;
            
            if (swipe > 10000) {
              handleSwipe(-1); // Swipe right -> previous
            } else if (swipe < -10000) {
              handleSwipe(1); // Swipe left -> next
            }
          }}
        >
          <div 
            className={`relative ${currentAdvertisement.redirect_url ? 'cursor-pointer' : ''}`}
            onClick={handleAdClick}
          >
            <div className={`h-full w-full relative ${!imageLoaded ? 'image-loading' : ''}`} style={{ minHeight: '176px' }}>
              <img 
                src={currentAdvertisement.image_url}
                alt={currentAdvertisement.title}
                width={658}
                height={176}
                className={`w-full h-full object-contain md:object-cover transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setImageLoaded(true)}
                fetchPriority="high"
                decoding="async"
              />
            </div>
            
            {/* Indicador de link externo */}
            {currentAdvertisement.redirect_url && (
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                <ExternalLink className="h-5 w-5 text-primary" />
              </div>
            )}
            
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
              <h3 className="text-white font-medium text-lg">{currentAdvertisement.title}</h3>
            </div>
          </div>
        </motion.div>

        {/* Indicadores de navegação */}
        {advertisements.length > 1 && (
          <div className="flex justify-center gap-2 mt-3">
            {advertisements.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  setImageLoaded(false);
                }}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'bg-primary w-8' 
                    : 'bg-muted-foreground/30 w-2'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
});

RandomAdvertisement.displayName = 'RandomAdvertisement';

export default RandomAdvertisement;
