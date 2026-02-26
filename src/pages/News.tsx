import React, { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import ScrollToTop from '@/components/ScrollToTop';
import NewsCard from '@/components/news/NewsCard';
import { useNews } from '@/hooks/useNews';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { useSEO } from '@/hooks/useSEO';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

const News = () => {
  const { news, isLoading, error } = useNews();
  const { user } = useAuth();
  const { profile } = useProfileData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightedNewsRef = useRef<HTMLDivElement>(null);
  const highlightId = searchParams.get('highlight');
  const { userCities, userId, isAdminOrMod } = useUserCityContext();

  const filteredNews = news.filter(item =>
    shouldShowByCity((item as any).city, userCities, userId, isAdminOrMod)
  );
  const { user } = useAuth();
  const { profile } = useProfileData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightedNewsRef = useRef<HTMLDivElement>(null);
  const highlightId = searchParams.get('highlight');

  const isJornalista = user && profile?.funcao_user === 'jornalista';

  // SEO dinâmico
  useSEO({
    title: 'Notícias',
    description: 'Últimas notícias e novidades da região de Piedade de Caratinga-MG. Fique por dentro de tudo que acontece.',
    keywords: 'notícias piedade de caratinga, novidades caratinga, acontecimentos, minas gerais, jornalismo local',
    url: '/news',
  });

  useEffect(() => {
    if (highlightId && highlightedNewsRef.current) {
      setTimeout(() => {
        highlightedNewsRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 300);
    }
  }, [highlightId, news]);

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      <ScrollToTop />
      
      <main className="container mx-auto px-4 pt-0">
        {/* Header com gradiente */}
        <div className="relative mb-4 p-2 rounded-xl bg-gradient-to-br from-primary/5 via-background to-accent/5 border border-border/30 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/3 to-transparent" />
          <div className="relative z-10">
            <h1 className="text-lg font-bold mb-1 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent text-center">
              Notícias
            </h1>
            <p className="text-muted-foreground text-sm text-center">
              Últimas novidades da região
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-3 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-5 w-3/4 rounded-lg" />
                <Skeleton className="h-4 w-full rounded-lg" />
                <Skeleton className="h-4 w-2/3 rounded-lg" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
              <span className="text-2xl">⚠️</span>
            </div>
            <p className="text-destructive font-medium text-lg mb-2">Erro ao carregar notícias</p>
            <p className="text-muted-foreground text-sm">Tente novamente mais tarde</p>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <span className="text-3xl">📰</span>
            </div>
            <p className="text-foreground font-medium text-lg mb-2">Nenhuma notícia disponível</p>
            <p className="text-muted-foreground text-sm">Volte mais tarde para ver as novidades</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredNews.map((item, index) => (
              <div 
                key={item.id}
                ref={item.id === highlightId ? highlightedNewsRef : null}
                className={item.id === highlightId ? 'animate-pulse-highlight' : ''}
              >
                <NewsCard news={item} index={index} />
              </div>
            ))}
          </div>
        )}
      </main>

      {isJornalista && (
        <Button
          onClick={() => navigate('/create-news')}
          className="fixed bottom-24 right-4 z-50 shadow-lg"
          size="lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          Adicionar Reportagem
        </Button>
      )}

      <BottomNavigation />
    </div>
  );
};

export default News;
