import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { uploadImagem } from '@/services/uploadImage';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/utils/logger';

export interface News {
  id: string;
  title: string;
  slug?: string;
  summary: string | null;
  subtitulo: string | null;
  image_url: string | null;
  images: string[];
  video_url: string | null;
  author_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  author_name?: string;
  author_avatar?: string;
}

export const useNews = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: news = [], isLoading, error } = useQuery({
    queryKey: ['news'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map((item: any) => ({
        ...item,
        author_name: 'Autor',
        author_avatar: null,
      })) as News[];
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const createNews = useMutation({
    mutationFn: async ({
      title,
      summary,
      images,
      video,
      city,
    }: {
      title: string;
      summary: string;
      images?: File[];
      video?: File;
      city?: string[];
    }) => {
      if (!user) throw new Error('Usuário não autenticado');

      const imageUrls: string[] = [];
      if (images && images.length > 0) {
        for (const image of images) {
          const { url } = await uploadImagem(image, 'news-images', user.id, 'post');
          if (url) imageUrls.push(url);
        }
      }

      let video_url = null;
      if (video) {
        const videoResult = await uploadImagem(video, 'news-images', user.id);
        video_url = videoResult.url;
      }

      const { data, error } = await supabase
        .from('news')
        .insert({
          title,
          summary,
          images: imageUrls,
          image_url: imageUrls[0] || null,
          video_url,
          author_id: user.id,
          city: city && city.length > 0 ? city : null,
        } as any)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] });
      toast({
        title: 'Notícia criada!',
        description: 'Sua notícia foi publicada com sucesso.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar notícia',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateNews = useMutation({
    mutationFn: async ({
      id,
      title,
      summary,
      images,
      video,
      imagesToDelete,
      city,
    }: {
      id: string;
      title: string;
      summary: string;
      images?: File[];
      video?: File;
      imagesToDelete?: string[];
      city?: string[];
    }) => {
      if (!user) throw new Error('Usuário não autenticado');

      // Deletar imagens antigas se necessário
      if (imagesToDelete && imagesToDelete.length > 0) {
        for (const imageUrl of imagesToDelete) {
          const imagePath = imageUrl.split('/').slice(-2).join('/');
          await supabase.storage.from('news-images').remove([imagePath]);
        }
      }

      // Upload de novas imagens
      const imageUrls: string[] = [];
      if (images && images.length > 0) {
        for (const image of images) {
          const { url } = await uploadImagem(image, 'news-images', user.id, 'post');
          if (url) imageUrls.push(url);
        }
      }

      let video_url = null;
      if (video) {
        const videoResult = await uploadImagem(video, 'news-images', user.id);
        video_url = videoResult.url;
      }

      const { data, error } = await supabase
        .from('news')
        .update({
          title,
          summary,
          ...(imageUrls.length > 0 && { 
            images: imageUrls,
            image_url: imageUrls[0] 
          }),
          ...(video_url && { video_url }),
          ...(city !== undefined && { city: city.length > 0 ? city : null }),
        } as any)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] });
      toast({
        title: 'Notícia atualizada!',
        description: 'Suas alterações foram salvas com sucesso.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar notícia',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteNews = useMutation({
    mutationFn: async (id: string) => {
      // Buscar a notícia para pegar as URLs das imagens e vídeo
      const { data: newsItem, error: fetchError } = await supabase
        .from('news')
        .select('images, video_url')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      // Helper function para extrair o caminho do storage de uma URL
      const getStoragePath = (url: string): string | null => {
        try {
          // Verificar se é uma URL do Supabase Storage
          if (!url.includes('supabase.co/storage')) {
            return null; // URL externa, não tentar deletar
          }
          
          // Extrair o caminho após 'news-images/'
          const match = url.match(/news-images\/(.+)$/);
          return match ? match[1] : null;
        } catch (error) {
          logger.error('Erro ao extrair caminho do storage:', error);
          return null;
        }
      };

      // Deletar imagens do storage
      if (newsItem.images && newsItem.images.length > 0) {
        const imagePaths = newsItem.images
          .map(getStoragePath)
          .filter((path): path is string => path !== null);
        
        if (imagePaths.length > 0) {
          const { error: deleteImagesError } = await supabase.storage
            .from('news-images')
            .remove(imagePaths);
          
          if (deleteImagesError) {
            logger.error('Erro ao deletar imagens:', deleteImagesError);
          }
        }
      }

      // Deletar vídeo do storage se existir
      if (newsItem.video_url) {
        const videoPath = getStoragePath(newsItem.video_url);
        if (videoPath) {
          const { error: deleteVideoError } = await supabase.storage
            .from('news-images')
            .remove([videoPath]);
          
          if (deleteVideoError) {
            logger.error('Erro ao deletar vídeo:', deleteVideoError);
          }
        }
      }

      // Deletar a notícia do banco de dados
      const { error } = await supabase
        .from('news')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] });
      queryClient.refetchQueries({ queryKey: ['news'] });
      toast({
        title: 'Notícia excluída!',
        description: 'A notícia foi removida com sucesso.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir notícia',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    news,
    isLoading,
    error,
    createNews,
    updateNews,
    deleteNews,
  };
};
