import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { logger } from "@/utils/logger";

export const useCoverActions = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverUploadDialogOpen, setCoverUploadDialogOpen] = useState(false);

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tamanho (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Arquivo muito grande",
        description: "A imagem deve ter no máximo 5MB",
        variant: "destructive",
      });
      return;
    }

    // Validar tipo
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Formato inválido",
        description: "Por favor, selecione uma imagem válida",
        variant: "destructive",
      });
      return;
    }

    setCoverFile(file);
    
    // Criar preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCoverUpdate = async () => {
    if (!coverFile || !user) {
      toast({
        title: "Erro",
        description: "Nenhuma imagem selecionada",
        variant: "destructive",
      });
      return;
    }

    setCoverLoading(true);

    try {
      // Upload da imagem
      const fileExt = coverFile.name.split('.').pop();
      const fileName = `${user.id}/cover-${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('profile-covers')
        .upload(fileName, coverFile, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) throw uploadError;

      // Obter URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('profile-covers')
        .getPublicUrl(fileName);

      // Moderação de IA antes de salvar no perfil
      try {
        const { data: modResult, error: modError } = await supabase.functions.invoke('moderate-content', {
          body: {
            imageUrls: [publicUrl],
            title: 'Foto de capa',
            description: '',
            userId: user.id,
          },
        });

        if (!modError && modResult && modResult.safe === false) {
          // Remover imagem do storage pois foi reprovada
          await supabase.storage.from('profile-covers').remove([fileName]);
          toast({
            title: "Imagem reprovada",
            description: modResult.reason || "Sua foto de capa foi reprovada por conter conteúdo inapropriado.",
            variant: "destructive",
          });
          return;
        }
      } catch (modErr) {
        logger.error("Moderação falhou (permitindo):", modErr);
      }

      // Atualizar perfil
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ cover_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      toast({
        title: "Sucesso!",
        description: "Foto de capa atualizada com sucesso",
      });

      // Limpar estado e fechar dialog
      setCoverFile(null);
      setCoverPreviewUrl(null);
      setCoverUploadDialogOpen(false);

    } catch (error) {
      logger.error("Erro ao atualizar cover:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a foto de capa",
        variant: "destructive",
      });
    } finally {
      setCoverLoading(false);
    }
  };

  return {
    coverFile,
    coverPreviewUrl,
    coverLoading,
    coverUploadDialogOpen,
    setCoverUploadDialogOpen,
    handleCoverFileChange,
    handleCoverUpdate,
  };
};
