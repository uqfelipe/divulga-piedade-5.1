import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
import { ImagePlus, Loader2, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import { parseCityFromDb } from '@/utils/cityHelpers';

const newsSchema = z.object({
  title: z.string().min(3, 'O título deve ter no mínimo 3 caracteres'),
  summary: z.string().min(10, 'O resumo deve ter no mínimo 10 caracteres'),
  images: z.array(z.instanceof(File)).optional(),
  video: z.instanceof(File).optional(),
});

type NewsFormData = z.infer<typeof newsSchema>;

const EditNews = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { updateNews } = useNews();
  
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [existingVideoUrl, setExistingVideoUrl] = useState<string | null>(null);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [cityError, setCityError] = useState(false);

  const { data: newsItem, isLoading } = useQuery({
    queryKey: ['news', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema),
  });

  useEffect(() => {
    if (newsItem) {
      reset({
        title: newsItem.title,
        summary: newsItem.summary || '',
      });
      setExistingImages(newsItem.images || []);
      setExistingVideoUrl(newsItem.video_url);
      const cities = parseCityFromDb((newsItem as any).city);
      setSelectedCities(cities);
    }
  }, [newsItem, reset]);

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

  const removeNewImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setSelectedImages(newImages);
    setImagePreviews(newPreviews);
    setValue('images', newImages);
  };

  const removeExistingImage = (imageUrl: string) => {
    setExistingImages(prev => prev.filter(img => img !== imageUrl));
    setImagesToDelete(prev => [...prev, imageUrl]);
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
    setExistingVideoUrl(null);
    setValue('video', undefined);
  };

  const onSubmit = async (data: NewsFormData) => {
    if (!id) return;
    if (selectedCities.length === 0) {
      setCityError(true);
      return;
    }
    setCityError(false);

    try {
      await updateNews.mutateAsync({
        id,
        title: data.title,
        summary: data.summary,
        images: selectedImages.length > 0 ? selectedImages : undefined,
        video: selectedVideo || undefined,
        imagesToDelete,
        city: selectedCities,
      });
      navigate('/news');
    } catch (error) {
      logger.error('Erro ao atualizar notícia:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Header />
        <main className="container mx-auto px-4 pt-20 max-w-2xl">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </main>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      <ScrollToTop />
      
      <main className="container mx-auto px-4 pt-20 max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">Editar Notícia</h1>
          <p className="text-divulgaCaratinga-text-secondary text-sm">
            Atualize as informações da notícia
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="Digite o título da notícia"
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            {/* City Selection */}
            <CityMultiSelect
              value={selectedCities}
              onChange={(cities) => { setSelectedCities(cities); setCityError(false); }}
              label="Cidades de exibição"
              error={cityError}
            />

            <div className="space-y-2">
              <Label htmlFor="summary">Resumo *</Label>
              <Textarea
                id="summary"
                {...register('summary')}
                placeholder="Escreva um resumo da notícia"
                rows={4}
              />
              {errors.summary && (
                <p className="text-xs text-destructive">{errors.summary.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Imagens Atuais</Label>
              {existingImages.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {existingImages.map((imageUrl, index) => (
                    <div key={index} className="relative w-full h-48 rounded-lg overflow-hidden group">
                      <img
                        src={imageUrl}
                        alt={`Imagem ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(imageUrl)}
                        className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma imagem atual</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="images">Adicionar Novas Imagens</Label>
              <div className="flex flex-col gap-4">
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 gap-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative w-full h-48 rounded-lg overflow-hidden group">
                        <img
                          src={preview}
                          alt={`Nova imagem ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeNewImage(index)}
                          className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Label
                  htmlFor="images"
                  className="flex items-center justify-center gap-2 border-2 border-dashed rounded-lg p-8 cursor-pointer hover:border-primary transition-colors"
                >
                  <ImagePlus className="w-5 h-5" />
                  <span>Adicionar mais imagens</span>
                </Label>
                <Input
                  id="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImagesChange}
                  className="hidden"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="video">Vídeo</Label>
              <div className="flex flex-col gap-4">
                {(videoPreview || existingVideoUrl) && (
                  <div className="relative w-full rounded-lg overflow-hidden group">
                    <video
                      src={videoPreview || existingVideoUrl || ''}
                      controls
                      className="w-full"
                    />
                    <button
                      type="button"
                      onClick={removeVideo}
                      className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <Label
                  htmlFor="video"
                  className="flex items-center justify-center gap-2 border-2 border-dashed rounded-lg p-8 cursor-pointer hover:border-primary transition-colors"
                >
                  <ImagePlus className="w-5 h-5" />
                  <span>{existingVideoUrl ? 'Substituir vídeo' : 'Adicionar vídeo'}</span>
                </Label>
                <Input
                  id="video"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="hidden"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/news')}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={updateNews.isPending}
                className="flex-1"
              >
                {updateNews.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  'Salvar Alterações'
                )}
              </Button>
            </div>
          </form>
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
};

export default EditNews;
