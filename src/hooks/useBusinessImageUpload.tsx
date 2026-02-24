import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { uploadImagem } from '@/services/uploadImage';

export const useBusinessImageUpload = (businessId: number) => {
  const [uploading, setUploading] = useState(false);
  
  const uploadAvatar = async (file: File) => {
    setUploading(true);
    try {
      const { url: imageUrl } = await uploadImagem(
        file, 
        'business-images',
        `business-${businessId}`,
        'avatar'
      );
      
      if (!imageUrl) throw new Error('Falha no upload');
      
      const { error } = await supabase
        .from('business_profiles')
        .update({ avatar_url: imageUrl })
        .eq('business_id', businessId);
      
      if (error) throw error;
      
      toast({ title: 'Logo atualizado com sucesso!' });
      return imageUrl;
    } catch (error: any) {
      toast({
        title: 'Erro ao atualizar logo',
        description: error.message,
        variant: 'destructive'
      });
      return null;
    } finally {
      setUploading(false);
    }
  };
  
  const uploadCover = async (file: File) => {
    setUploading(true);
    try {
      const { url: imageUrl } = await uploadImagem(
        file,
        'business-images',
        `business-${businessId}`,
        'cover'
      );
      
      if (!imageUrl) throw new Error('Falha no upload');
      
      const { error } = await supabase
        .from('business_profiles')
        .update({ cover_image: imageUrl })
        .eq('business_id', businessId);
      
      if (error) throw error;
      
      toast({ title: 'Capa atualizada com sucesso!' });
      return imageUrl;
    } catch (error: any) {
      toast({
        title: 'Erro ao atualizar capa',
        description: error.message,
        variant: 'destructive'
      });
      return null;
    } finally {
      setUploading(false);
    }
  };
  
  return { uploadAvatar, uploadCover, uploading };
};
