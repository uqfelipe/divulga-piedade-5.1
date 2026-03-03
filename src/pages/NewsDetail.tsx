import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays, User, Volume2, VolumeX, Pause, Play, Share2, Copy, Check } from 'lucide-react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import ScrollToTop from '@/components/ScrollToTop';
import OptimizedImage from '@/components/common/OptimizedImage';
import { Button } from '@/components/ui/button';
import { useNews } from '@/hooks/useNews';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import NewsJsonLd from '@/components/news/NewsJsonLd';
import { useSEO } from '@/hooks/useSEO';
const NewsDetail = () => {
  const {
    id
  } = useParams<{
    id: string;
  }>();
  const navigate = useNavigate();
  const {
    news,
    isLoading,
    error
  } = useNews();
  const {
    toast
  } = useToast();
  const {
    isSupported,
    isSpeaking,
    isPaused,
    speak,
    pause,
    resume,
    stop
  } = useTextToSpeech();
  const [copied, setCopied] = React.useState(false);

  // Buscar por slug ou ID
  const currentNews = news.find(item => item.slug === id || item.id === id);
  const shareUrl = window.location.href;
  const shareTitle = currentNews?.title || 'Notícia';

  useSEO({
    title: currentNews?.title,
    description: currentNews?.subtitulo || currentNews?.summary?.substring(0, 160) || undefined,
    image: currentNews?.images?.[0] || currentNews?.image_url || undefined,
    url: `/n/${currentNews?.slug || id}`,
    type: 'article',
    author: currentNews?.author_name || undefined,
    publishedTime: currentNews?.created_at,
    modifiedTime: currentNews?.updated_at,
  });
  const handleReadArticle = () => {
    if (!isSupported) {
      toast({
        title: "Recurso não suportado",
        description: "Seu navegador não suporta leitura de texto.",
        variant: "destructive"
      });
      return;
    }
    if (!currentNews) return;

    // Preparar o texto para leitura
    const textToRead = `
      ${currentNews.title}.
      ${currentNews.subtitulo || ''}.
      ${currentNews.summary || 'Conteúdo não disponível.'}
    `.trim();
    speak(textToRead);
  };
  const handleToggleReading = () => {
    if (isSpeaking) {
      if (isPaused) {
        resume();
      } else {
        pause();
      }
    } else {
      handleReadArticle();
    }
  };
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: "Link copiado!",
        description: "O link foi copiado para a área de transferência."
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o link.",
        variant: "destructive"
      });
    }
  };
  const handleShareWhatsApp = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareTitle}\n\n${shareUrl}`)}`;
    window.open(whatsappUrl, '_blank');
  };
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: currentNews?.subtitulo || '',
          url: shareUrl
        });
      } catch (error) {
        // User cancelled or error occurred
      }
    }
  };
  if (isLoading) {
    return <div className="min-h-screen bg-background pb-20">
        <Header />
        <ScrollToTop />
        
        <main className="container mx-auto px-4 pt-0">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-64 w-full mb-6" />
          <Skeleton className="h-8 w-3/4 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </main>

        <BottomNavigation />
      </div>;
  }
  if (error || !currentNews) {
    return <div className="min-h-screen bg-background pb-20">
        <Header />
        <ScrollToTop />
        
        <main className="container mx-auto px-4 pt-0">
          <Button variant="ghost" onClick={() => navigate('/news')} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          
          <div className="text-center py-12">
            <p className="text-destructive">
              {error ? 'Erro ao carregar notícia' : 'Notícia não encontrada'}
            </p>
          </div>
        </main>

        <BottomNavigation />
      </div>;
  }
  const formattedDate = format(new Date(currentNews.created_at), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", {
    locale: ptBR
  });
  return <div className="min-h-screen bg-background pb-20">
      <NewsJsonLd news={currentNews} />
      <Header />
      <ScrollToTop />
      
      <main className="container mx-auto px-4 pt-0">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate('/news')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          <div className="flex gap-2">
            {/* Compartilhar */}
            <div className="flex gap-2">
              {navigator.share ? <Button variant="outline" size="sm" onClick={handleNativeShare}>
                  <Share2 className="w-4 h-4 mr-2" />
                  Compartilhar
                </Button> : <>
                  <Button variant="outline" size="sm" onClick={handleCopyLink}>
                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copied ? 'Copiado!' : 'Copiar link'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleShareWhatsApp} className="bg-[#25D366] hover:bg-[#20BA5A] text-white border-[#25D366]">
                    WhatsApp
                  </Button>
                </>}
            </div>

            {/* Leitura de texto */}
            {isSupported && <div className="flex gap-2">
                <Button variant={isSpeaking ? "default" : "outline"} size="sm" onClick={handleToggleReading}>
                  {isSpeaking ? isPaused ? <>
                        <Play className="w-4 h-4 mr-2" />
                        Continuar
                      </> : <>
                        <Pause className="w-4 h-4 mr-2" />
                        Pausar
                      </> : <>
                      <Volume2 className="w-4 h-4 mr-2" />
                      Ouvir
                    </>}
                </Button>
                
                {isSpeaking && <Button variant="ghost" size="sm" onClick={stop}>
                    <VolumeX className="w-4 h-4" />
                  </Button>}
              </div>}
          </div>
        </div>

        <article className="max-w-4xl mx-auto">
          {/* Hero Section com Título e Subtítulo */}
          <div className="mb-8 space-y-4 animate-fade-in">
            <h1 className="md:text-4xl lg:text-5xl leading-tight text-center mx-0 text-base font-extrabold font-sans">
              {currentNews.title}
            </h1>
            
            {currentNews.subtitulo && <p className="text-xl md:text-2xl text-primary font-medium leading-relaxed animate-fade-in" style={{
            animationDelay: '0.1s'
          }}>
                {currentNews.subtitulo}
              </p>}
          </div>

          {/* Carousel de Imagens */}
          {currentNews.images && currentNews.images.length > 0 && <div className="mb-8">
              <Carousel className="w-full">
                <CarouselContent>
                  {currentNews.images.map((imageUrl, index) => <CarouselItem key={index}>
                      <div className="rounded-xl overflow-hidden">
                        <OptimizedImage src={imageUrl} alt={`${currentNews.title} - Imagem ${index + 1}`} aspectRatio="video" type="banner" clickable={true} />
                      </div>
                    </CarouselItem>)}
                </CarouselContent>
                <CarouselPrevious className="left-2" />
                <CarouselNext className="right-2" />
              </Carousel>
            </div>}

          {/* Metadados */}
          <div className="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-border">
            <div className="flex items-center gap-1.5 text-xs text-divulgaCaratinga-text-secondary">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>{formattedDate}</span>
            </div>
            
            {currentNews.author_name && <div className="flex items-center gap-1.5 text-xs text-divulgaCaratinga-text-secondary">
                <User className="w-3.5 h-3.5" />
                <span>{currentNews.author_name}</span>
              </div>}
          </div>

          {/* Conteúdo */}
          <div className="prose prose-lg max-w-none mb-8">
            <div className="text-base md:text-lg text-divulgaCaratinga-text-primary leading-relaxed whitespace-pre-wrap space-y-4">
              {currentNews.summary || 'Conteúdo da notícia não disponível.'}
            </div>
          </div>

          {/* Vídeo */}
          {currentNews.video_url && <div className="mb-8">
              <div className="rounded-xl overflow-hidden">
                <video src={currentNews.video_url} controls className="w-full" />
              </div>
            </div>}
        </article>
      </main>

      <BottomNavigation />
    </div>;
};
export default NewsDetail;