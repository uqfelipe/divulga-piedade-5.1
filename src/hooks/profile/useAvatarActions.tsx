
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { logger } from "@/utils/logger";

export const useAvatarActions = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  
  // Avatar upload state
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const uploadAvatar = async (): Promise<string | null> => {
    if (!avatarFile || !user) return null;
    
    try {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `${user.id}/avatar-${Date.now()}.${fileExt}`;
      
      // Remove arquivo antigo se existir
      const { data: existingFiles } = await supabase.storage
        .from('avatars')
        .list(user.id);
      
      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map(file => `${user.id}/${file.name}`);
        await supabase.storage
          .from('avatars')
          .remove(filesToDelete);
      }
      
      // Faz upload do novo arquivo
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, avatarFile, {
          upsert: true
        });
        
      if (uploadError) {
        throw uploadError;
      }
      
      // Obtém a URL pública com timestamp para evitar cache
      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);
        
      return `${data.publicUrl}?t=${Date.now()}`;
    } catch (error) {
      logger.error("Error uploading avatar:", error);
      toast({
        title: "Erro ao fazer upload da imagem",
        description: "Não foi possível fazer o upload da imagem. Tente novamente.",
        variant: "destructive",
      });
      return null;
    }
  };

  const handleAvatarUpdate = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      let newAvatarUrl = avatarUrl;
      
      if (avatarFile) {
        const uploadedUrl = await uploadAvatar();
        if (uploadedUrl) {
          // Moderação de IA antes de salvar no perfil
          try {
            const { data: modResult, error: modError } = await supabase.functions.invoke('moderate-content', {
              body: {
                imageUrls: [uploadedUrl],
                title: 'Foto de perfil',
                description: '',
                userId: user.id,
              },
            });

            if (!modError && modResult && modResult.safe === false) {
              // Remover imagem do storage pois foi reprovada
              const filePath = uploadedUrl.split('/avatars/')[1]?.split('?')[0];
              if (filePath) {
                await supabase.storage.from('avatars').remove([filePath]);
              }
              toast({
                title: "Imagem reprovada",
                description: modResult.reason || "Sua foto de perfil foi reprovada por conter conteúdo inapropriado.",
                variant: "destructive",
              });
              return;
            }
          } catch (modErr) {
            logger.error("Moderação falhou (permitindo):", modErr);
          }

          newAvatarUrl = uploadedUrl;
          
          // Update avatar URL ONLY in profiles table
          // This ensures custom avatar persists even after Google login
          const { error: profileError } = await supabase
            .from("profiles")
            .update({ 
              avatar_url: newAvatarUrl,
              updated_at: new Date().toISOString()
            })
            .eq("id", user.id);
            
          if (profileError) throw profileError;
          
          setAvatarUrl(newAvatarUrl);
          
          toast({
            title: "Foto atualizada",
            description: "Sua foto de perfil foi atualizada com sucesso.",
          });

          // Invalidar cache para recarregar o perfil
          await queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
          
          // Forçar reload para garantir que a nova foto seja exibida sem cache
          setTimeout(() => {
            window.location.reload();
          }, 500);
        }
      }
    } catch (error) {
      logger.error("Error updating avatar:", error);
      toast({
        title: "Erro ao atualizar foto",
        description: "Não foi possível atualizar sua foto. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setAvatarFile(null);
      setPreviewUrl("");
      setUploadDialogOpen(false);
    }
  };

  return {
    loading,
    avatarUrl,
    setAvatarUrl,
    uploadDialogOpen,
    setUploadDialogOpen,
    avatarFile,
    previewUrl,
    handleFileChange,
    handleAvatarUpdate
  };
};
