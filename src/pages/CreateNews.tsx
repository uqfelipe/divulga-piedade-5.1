import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import ScrollToTop from '@/components/ScrollToTop';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { useNews } from '@/hooks/useNews';
import CityMultiSelect from '@/components/auth/CityMultiSelect';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { ImagePlus, Loader2, X, Video, FileText, Image as ImageIcon } from 'lucide-react';
import { logger } from '@/utils/logger';
import { parseCityFromDb } from '@/utils/cityHelpers';

const newsSchema = z.object({
  title: z.string().min(3, 'O título deve ter no mínimo 3 caracteres'),
  summary: z.string().min(10, 'O resumo deve ter no mínimo 10 caracteres'),
  images: z.array(z.instanceof(File)).optional(),
  video: z.instanceof(File).optional()
});
type NewsFormData = z.infer<typeof newsSchema>;

const CreateNews = () => {
  const navigate = useNavigate();
  const { createNews } = useNews();
  const { sensitiveData } = useProfileData();
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [cityError, setCityError] = useState(false);

  useEffect(() => {
    if (sensitiveData?.city && selectedCities.length === 0) {
      const cities = parseCityFromDb(sensitiveData.city);
      if (cities.length > 0) setSelectedCities(cities);
    }
  }, [sensitiveData]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema)
  });
  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newImages = [...selectedImages, ...files];
      setSelectedImages(newImages);
      setValue('images', newImages);
      const newPreviews: string[] = [];
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result as string);
          if (newPreviews.length === files.length) {
            setImagePreviews(prev => [...prev, ...newPreviews]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };
  const removeImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setSelectedImages(newImages);
    setImagePreviews(newPreviews);
    setValue('images', newImages);
  };
  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedVideo(file);
      setValue('video', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  const removeVideo = () => {
    setSelectedVideo(null);
    setVideoPreview(null);
    setValue('video', undefined);
  };
  const onSubmit = async (data: NewsFormData) => {
    if (selectedCities.length === 0) {
      setCityError(true);
      return;
    }
    setCityError(false);
    try {
      await createNews.mutateAsync({
        title: data.title,
        summary: data.summary,
        images: data.images,
        video: data.video,
        city: selectedCities,
      });
      navigate('/news');
    } catch (error) {
      logger.error('Erro ao criar notícia:', error);
    }
  };
  return <div className="min-h-screen bg-background pb-24 md:pb-20">
      <Header />
      <ScrollToTop />
      
      <main className="container px-4 pt-20 pb-8 max-w-3xl mx-px my-0 py-0">
        {/* Header Section */}
        <div className="mb-6 md:mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold mb-2 text-foreground">
            Criar Nova Notícia
          </h1>
          <p className="text-muted-foreground text-sm md:text-base">
            Compartilhe as últimas novidades com a comunidade
          </p>
        </div>

        <Card className="p-4 md:p-6 lg:p-8 shadow-lg animate-fade-in">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input id="title" {...register('title')} placeholder="Digite o título da notícia" />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>

            {/* City Selection */}
            <CityMultiSelect
              value={selectedCities}
              onChange={(cities) => { setSelectedCities(cities); setCityError(false); }}
              label="Cidades de exibição"
              error={cityError}
            />

            {/* Summary Section */}
            <div className="space-y-2">
              <Label htmlFor="summary" className="flex items-center gap-2 text-sm md:text-base font-medium">
                <FileText className="w-4 h-4 text-primary" />
                Conteúdo da Notícia
                <span className="text-destructive">*</span>
              </Label>
              <Textarea id="summary" {...register('summary')} placeholder="Escreva o conteúdo completo da sua notícia aqui..." rows={6} className="resize-none text-base" />
              {errors.summary && <p className="text-xs md:text-sm text-destructive flex items-center gap-1">
                  {errors.summary.message}
                </p>}
            </div>

            {/* Divider */}
            <div className="border-t border-border my-6" />

            {/* Images Section */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm md:text-base font-medium">
                <ImageIcon className="w-4 h-4 text-primary" />
                Imagens da Notícia
                <span className="text-xs text-muted-foreground font-normal">(opcional, múltiplas)</span>
              </Label>
              
              {imagePreviews.length > 0 && <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                  {imagePreviews.map((preview, index) => <div key={index} className="relative aspect-video rounded-lg overflow-hidden group bg-muted animate-scale-in">
                      <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      <button type="button" onClick={() => removeImage(index)} className="absolute top-2 right-2 bg-destructive/90 backdrop-blur-sm text-destructive-foreground rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg">
                        <X className="w-4 h-4" />
                      </button>
                      <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded">
                        Imagem {index + 1}
                      </div>
                    </div>)}
                </div>}
              
              <Label htmlFor="images" className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-border rounded-xl p-6 md:p-8 cursor-pointer hover:border-primary hover:bg-accent/50 transition-all group">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ImagePlus className="w-6 h-6 md:w-7 md:h-7 text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-sm md:text-base font-medium text-foreground mb-1">
                    Adicionar Imagens
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    Clique para selecionar múltiplas imagens
                  </p>
                </div>
              </Label>
              <Input id="images" type="file" accept="image/*" multiple onChange={handleImagesChange} className="hidden" />
            </div>

            {/* Video Section */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 text-sm md:text-base font-medium">
                <Video className="w-4 h-4 text-primary" />
                Vídeo da Notícia
                <span className="text-xs text-muted-foreground font-normal">(opcional)</span>
              </Label>
              
              {videoPreview && <div className="relative w-full rounded-lg overflow-hidden group bg-muted animate-scale-in">
                  <video src={videoPreview} controls className="w-full rounded-lg" />
                  <button type="button" onClick={removeVideo} className="absolute top-3 right-3 bg-destructive/90 backdrop-blur-sm text-destructive-foreground rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>}
              
              <Label htmlFor="video" className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-border rounded-xl p-6 md:p-8 cursor-pointer hover:border-primary hover:bg-accent/50 transition-all group">
                <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Video className="w-6 h-6 md:w-7 md:h-7 text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-sm md:text-base font-medium text-foreground mb-1">
                    Adicionar Vídeo
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    Clique para selecionar um arquivo de vídeo
                  </p>
                </div>
              </Label>
              <Input id="video" type="file" accept="video/*" onChange={handleVideoChange} className="hidden" />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate('/news')} className="flex-1 h-11 md:h-12 text-base">
                Cancelar
              </Button>
              <Button type="submit" disabled={createNews.isPending} className="flex-1 h-11 md:h-12 text-base font-medium">
                {createNews.isPending ? <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Publicando...
                  </> : 'Publicar Notícia'}
              </Button>
            </div>
          </form>
        </Card>
      </main>

      <BottomNavigation />
    </div>;
};
export default CreateNews;