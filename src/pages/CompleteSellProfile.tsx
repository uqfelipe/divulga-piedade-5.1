import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, User, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { logger } from "@/utils/logger";
import { useProfileData } from "@/hooks/profile/useProfileData";
import LoadingScreen from "@/components/common/LoadingScreen";
import { 
  formatPhoneNumber, 
  unformatPhoneNumber, 
  validateWhatsApp 
} from "@/utils/phoneValidator";


export default function CompleteSellProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { profile, isLoading: isLoadingProfile } = useProfileData();
  const [whatsapp, setWhatsapp] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (profile) {
      setWhatsapp(profile.whatsapp ? formatPhoneNumber(profile.whatsapp) : "");
      setAvatarPreview(profile.avatar_url || "");
      setWhatsappError(null);
      
      // Se já tiver WhatsApp e Avatar, redirecionar automaticamente
      const hasWhatsapp = profile.whatsapp && profile.whatsapp.trim().length > 0;
      const hasAvatar = profile.avatar_url && profile.avatar_url.trim().length > 0;
      
      if (hasWhatsapp && hasAvatar) {
        navigate('/create-sell-item');
      }
    }
  }, [profile, navigate]);

  const handleWhatsAppChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    setWhatsapp(formatted);
    setWhatsappError(null);
  };

  const handleWhatsAppBlur = () => {
    if (whatsapp.trim()) {
      const error = validateWhatsApp(whatsapp);
      setWhatsappError(error);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAvatarToStorage = async (): Promise<string | null> => {
    if (!avatarFile) return null;
    
    try {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `${user!.id}/avatar-${Date.now()}.${fileExt}`;
      
      // Remove arquivo antigo se existir
      const { data: existingFiles } = await supabase.storage
        .from('avatars')
        .list(user!.id);
      
      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map(file => `${user!.id}/${file.name}`);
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
      
      // Obtém a URL pública
      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);
        
      return data.publicUrl;
    } catch (error) {
      logger.error("Error uploading avatar:", error);
      return null;
    }
  };

  const handleSave = async () => {
    // Validar campos obrigatórios
    if (!whatsapp || !whatsapp.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Por favor, preencha o campo WhatsApp.",
        variant: "destructive",
      });
      return;
    }

    if (!avatarPreview || (!profile?.avatar_url && !avatarFile)) {
      toast({
        title: "Foto obrigatória",
        description: "Por favor, adicione uma foto de perfil.",
        variant: "destructive",
      });
      return;
    }

    // Validar WhatsApp
    const error = validateWhatsApp(whatsapp);
    if (error) {
      setWhatsappError(error);
      toast({
        title: "WhatsApp inválido",
        description: error,
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);

      let avatarUrl = profile?.avatar_url || "";

      // Upload da foto se houver uma nova
      if (avatarFile) {
        const uploadedUrl = await uploadAvatarToStorage();
        if (!uploadedUrl) {
          toast({
            title: "Erro ao fazer upload",
            description: "Não foi possível enviar a foto. Tente novamente.",
            variant: "destructive",
          });
          setIsSaving(false);
          return;
        }
        avatarUrl = uploadedUrl;
      }

      // Primeiro, verificar se o perfil existe
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user?.id)
        .maybeSingle();

      if (existingProfile) {
        // Se existe, atualizar
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ 
            whatsapp: unformatPhoneNumber(whatsapp),
            avatar_url: avatarUrl,
          })
          .eq("id", user?.id);

        if (updateError) throw updateError;
      } else {
        // Se não existe, criar
        const { error: insertError } = await supabase
          .from("profiles")
          .insert({ 
            id: user?.id,
            name: user?.user_metadata?.name || user?.email?.split('@')[0] || 'Usuário',
            whatsapp: unformatPhoneNumber(whatsapp),
            avatar_url: avatarUrl,
          });

        if (insertError) throw insertError;
      }

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      });

      // Invalidar cache para recarregar o perfil
      await queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });

      // Redirecionar de volta para criar anúncio
      navigate("/create-sell-item");
    } catch (error) {
      logger.error("Erro ao completar perfil:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as informações. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingProfile) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="container max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">
              Complete seu perfil
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground">
              Preencha as informações para publicar seu anúncio 📢
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-card rounded-lg shadow-lg p-6 sm:p-8 border space-y-6">
          <div className="space-y-2">
            <Label htmlFor="whatsapp" className="flex items-center gap-2 text-sm font-medium">
              <MessageCircle className="h-4 w-4 text-primary" />
              WhatsApp <span className="text-red-500">*</span>
            </Label>
            <Input
              id="whatsapp"
              type="tel"
              placeholder="(00) 00000-0000"
              value={whatsapp}
              onChange={(e) => handleWhatsAppChange(e.target.value)}
              onBlur={handleWhatsAppBlur}
              disabled={isSaving}
              className={`h-12 text-base ${whatsappError ? "border-destructive" : ""}`}
              autoComplete="tel"
              inputMode="tel"
            />
            {whatsappError && <p className="text-sm text-destructive mt-1">{whatsappError}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatar" className="flex items-center gap-2 text-sm font-medium">
              <User className="h-4 w-4 text-primary" />
              Foto de Perfil <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-4">
              {avatarPreview && (
                <img
                  src={avatarPreview}
                  alt="Preview"
                  className="w-20 h-20 rounded-full object-cover border-2 border-border"
                />
              )}
              <Input
                id="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={isSaving}
                className="h-12 text-base"
              />
            </div>
            {!profile?.avatar_url && !avatarFile && (
              <p className="text-sm text-muted-foreground">
                Você precisa adicionar uma foto de perfil para publicar anúncios
              </p>
            )}
          </div>

          <div className="pt-4">
            <Button 
              type="button"
              onClick={handleSave}
              disabled={isSaving} 
              className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold"
              size="lg"
            >
              {isSaving ? "Salvando..." : "Salvar e Publicar 📢"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
