import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, Camera, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { logger } from "@/utils/logger";
import { useProfileData } from "@/hooks/profile/useProfileData";
import LoadingScreen from "@/components/common/LoadingScreen";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import defaultAvatarImg from "@/assets/default-avatar.png";
import { 
  formatPhoneNumber, 
  unformatPhoneNumber, 
  validateWhatsApp 
} from "@/utils/phoneValidator";
import { uploadImagem } from "@/services/uploadImage";
import { useWhatsAppAvatar } from "@/hooks/profile/useWhatsAppAvatar";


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
  const { fetchAndSetAvatar } = useWhatsAppAvatar();

  const displayName = profile?.name || user?.name || user?.email?.split('@')[0] || "Usuário";
  const hasWhatsapp = !!(profile?.whatsapp && profile.whatsapp.trim().length > 0);
  const hasAvatar = !!(avatarPreview && avatarPreview.trim().length > 0);

  useEffect(() => {
    if (profile) {
      setWhatsapp(profile.whatsapp ? formatPhoneNumber(profile.whatsapp) : "");
      setAvatarPreview(profile.avatar_url || "");
      setWhatsappError(null);
      
      const profileHasWhatsapp = profile.whatsapp && profile.whatsapp.trim().length > 0;
      const profileHasAvatar = profile.avatar_url && profile.avatar_url.trim().length > 0;
      
      if (profileHasWhatsapp && profileHasAvatar) {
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
      const { data: existingFiles } = await supabase.storage
        .from('avatars')
        .list(user!.id);

      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map(f => `${user!.id}/${f.name}`);
        await supabase.storage.from('avatars').remove(filesToDelete);
      }

      const { url } = await uploadImagem(avatarFile, 'avatars', user!.id, 'avatar');
      return url;
    } catch (error) {
      logger.error("Error uploading avatar:", error);
      return null;
    }
  };

  const handleSave = async () => {
    if (!whatsapp || !whatsapp.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Por favor, preencha o campo WhatsApp.",
        variant: "destructive",
      });
      return;
    }

    if (!avatarPreview && !avatarFile) {
      toast({
        title: "Foto obrigatória",
        description: "Por favor, adicione uma foto de perfil.",
        variant: "destructive",
      });
      return;
    }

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

      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user?.id)
        .maybeSingle();

      if (existingProfile) {
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ 
            whatsapp: unformatPhoneNumber(whatsapp),
            avatar_url: avatarUrl,
          })
          .eq("id", user?.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("profiles")
          .insert({ 
            id: user?.id,
            name: user?.name || user?.email?.split('@')[0] || 'Usuário',
            whatsapp: unformatPhoneNumber(whatsapp),
            avatar_url: avatarUrl,
          });

        if (insertError) throw insertError;
      }

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      });

      await queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });

      if (!avatarUrl && user?.id) {
        fetchAndSetAvatar(unformatPhoneNumber(whatsapp), user.id);
      }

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
    <div className="min-h-screen bg-gradient-to-b from-primary/8 via-background to-background">
      <div className="container max-w-md mx-auto px-4 py-6">
        {/* Back button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="mb-6 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Voltar
        </Button>

        {/* Avatar + greeting */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative group">
            <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
              <AvatarImage 
                src={avatarPreview || defaultAvatarImg} 
                alt={displayName} 
                className="object-cover"
              />
              <AvatarFallback className="text-2xl font-semibold bg-muted">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {hasAvatar && (
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-1 shadow-md">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            )}
          </div>
          <h1 className="text-xl font-bold mt-4 text-foreground">
            Olá, {displayName}!
          </h1>
          <p className="text-sm text-muted-foreground mt-1 text-center max-w-xs">
            Complete as informações abaixo para publicar seu anúncio
          </p>
        </div>

        {/* Checklist status */}
        <div className="flex gap-3 mb-6">
          <div className={`flex-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors ${
            hasWhatsapp 
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
              : "bg-muted text-muted-foreground"
          }`}>
            {hasWhatsapp ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
            WhatsApp
          </div>
          <div className={`flex-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors ${
            hasAvatar 
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" 
              : "bg-muted text-muted-foreground"
          }`}>
            {hasAvatar ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
            Foto de perfil
          </div>
        </div>

        {/* Form */}
        <div className="space-y-5">
          {/* WhatsApp field */}
          <div className="bg-card rounded-2xl border p-4 space-y-2.5">
            <Label htmlFor="whatsapp" className="flex items-center gap-2 text-sm font-medium">
              <MessageCircle className="h-4 w-4 text-primary" />
              WhatsApp
            </Label>
            <Input
              id="whatsapp"
              type="tel"
              placeholder="(00) 00000-0000"
              value={whatsapp}
              onChange={(e) => handleWhatsAppChange(e.target.value)}
              onBlur={handleWhatsAppBlur}
              disabled={isSaving}
              className={`h-11 text-base rounded-xl bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary ${whatsappError ? "ring-1 ring-destructive" : ""}`}
              autoComplete="tel"
              inputMode="tel"
            />
            {whatsappError && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {whatsappError}
              </p>
            )}
          </div>

          {/* Avatar field */}
          <div className="bg-card rounded-2xl border p-4 space-y-3">
            <Label htmlFor="avatar" className="flex items-center gap-2 text-sm font-medium">
              <Camera className="h-4 w-4 text-primary" />
              Foto de Perfil
            </Label>

            <label
              htmlFor="avatar"
              className="flex items-center gap-4 cursor-pointer group"
            >
              <Avatar className="w-14 h-14 border-2 border-dashed border-border group-hover:border-primary transition-colors">
                <AvatarImage 
                  src={avatarPreview || defaultAvatarImg} 
                  alt="Preview" 
                  className="object-cover"
                />
                <AvatarFallback className="bg-muted">
                  <Camera className="h-5 w-5 text-muted-foreground" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {avatarFile ? "Foto selecionada ✓" : hasAvatar ? "Alterar foto" : "Escolher foto"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Toque para {hasAvatar ? "trocar" : "adicionar"} sua foto
                </p>
              </div>
            </label>
            <Input
              id="avatar"
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              disabled={isSaving}
              className="hidden"
            />
          </div>

          {/* Save button */}
          <Button 
            type="button"
            onClick={handleSave}
            disabled={isSaving} 
            className="w-full h-12 text-base font-semibold rounded-2xl active:scale-[0.98] transition-transform"
            size="lg"
          >
            {isSaving ? "Salvando..." : "Salvar e continuar"}
          </Button>
        </div>
      </div>
    </div>
  );
}
