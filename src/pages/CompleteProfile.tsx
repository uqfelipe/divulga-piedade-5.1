import { useState, useEffect } from "react";
import { cityToDisplay } from "@/utils/cityHelpers";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, MapPin, ArrowLeft, Camera } from "lucide-react";
import { logger } from "@/utils/logger";
import { useAuth } from "@/contexts/AuthContext";
import { useProfileData } from "@/hooks/profile/useProfileData";
import LoadingScreen from "@/components/common/LoadingScreen";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { 
  formatPhoneNumber, 
  unformatPhoneNumber, 
  validateWhatsApp 
} from "@/utils/phoneValidator";
import { formatCPF, unformatCPF, validateCPF } from "@/utils/cpfValidator";
import { uploadImagem } from "@/services/uploadImage";
import { useWhatsAppAvatar } from "@/hooks/profile/useWhatsAppAvatar";

export default function CompleteProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { profile, isLoading: isLoadingProfile } = useProfileData();
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [chavePix, setChavePix] = useState("");
  const [tipoChavePix, setTipoChavePix] = useState("email");
  const [isSaving, setIsSaving] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [pixError, setPixError] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const { toast } = useToast();
  const { fetchAndSetAvatar } = useWhatsAppAvatar();

  useEffect(() => {
    if (profile) {
      setWhatsapp(profile.whatsapp ? formatPhoneNumber(profile.whatsapp) : "");
      setCity(cityToDisplay(profile.city));
      setChavePix(profile.chave_pix || "");
      // Sempre usa a foto do perfil como preview se não tiver arquivo selecionado
      if (!avatarFile) {
        setPreviewUrl(profile.avatar_url || "");
      }
      setWhatsappError(null);
      setPixError(null);
    }
  }, [profile, avatarFile]);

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

  const validatePixKey = (value: string, type: string): string | null => {
    if (!value.trim()) return null;

    switch (type) {
      case "email": {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return "Email inválido";
        }
        return null;
      }
      case "cpf": {
        if (!validateCPF(value)) {
          return "CPF inválido";
        }
        return null;
      }
      case "telefone": {
        const error = validateWhatsApp(value);
        if (error) {
          return error;
        }
        return null;
      }
      case "aleatoria": {
        const cleanValue = value.replace(/[\s-]/g, "");
        if (cleanValue.length < 32) {
          return "Chave aleatória deve ter pelo menos 32 caracteres";
        }
        return null;
      }
      default:
        return null;
    }
  };

  const handlePixChange = (value: string) => {
    // Aplicar formatação automática para CPF e telefone
    if (tipoChavePix === "cpf") {
      const formatted = formatCPF(value);
      setChavePix(formatted);
    } else if (tipoChavePix === "telefone") {
      const formatted = formatPhoneNumber(value);
      setChavePix(formatted);
    } else {
      setChavePix(value);
    }
    setPixError(null);
  };

  const handlePixBlur = () => {
    if (chavePix.trim()) {
      const error = validatePixKey(chavePix, tipoChavePix);
      setPixError(error);
    }
  };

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
      // Remove arquivos antigos
      const { data: existingFiles } = await supabase.storage
        .from('avatars')
        .list(user.id);

      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map(f => `${user.id}/${f.name}`);
        await supabase.storage.from('avatars').remove(filesToDelete);
      }

      // Upload inteligente: ImgBB <= 30MB, Supabase > 30MB
      const { url } = await uploadImagem(avatarFile, 'avatars', user.id, 'avatar');
      return `${url}?t=${Date.now()}`;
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

  const handleTipoPixChange = (value: string) => {
    setTipoChavePix(value);
    setPixError(null);
    // Limpar o campo ao mudar o tipo
    setChavePix("");
  };

  const handleSave = async () => {
    // Validar campos obrigatórios
    
    // Validar foto de perfil obrigatória
    if (!avatarFile && !profile?.avatar_url) {
      toast({
        title: "Foto de perfil obrigatória",
        description: "Por favor, adicione uma foto de perfil.",
        variant: "destructive",
      });
      return;
    }
    
    if (!whatsapp || !whatsapp.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Por favor, preencha o campo WhatsApp.",
        variant: "destructive",
      });
      return;
    }

    if (!city || !city.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Por favor, preencha o campo Cidade.",
        variant: "destructive",
      });
      return;
    }

    if (!chavePix || !chavePix.trim()) {
      toast({
        title: "Campo obrigatório",
        description: "Por favor, preencha o campo Chave PIX.",
        variant: "destructive",
      });
      return;
    }

    // Validar Chave PIX
    const pixValidationError = validatePixKey(chavePix, tipoChavePix);
    if (pixValidationError) {
      setPixError(pixValidationError);
      toast({
        title: "Chave PIX inválida",
        description: pixValidationError,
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

      let avatarUrl = null;
      if (avatarFile) {
        avatarUrl = await uploadAvatar();
      }

      // Primeiro, verificar se o perfil existe
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user?.id)
        .maybeSingle();

      const updateData = {
        whatsapp: unformatPhoneNumber(whatsapp),
        city: (city.includes(',') ? city.split(',').map(c => c.trim()).filter(Boolean) : [city.trim()]) as any,
        chave_pix: tipoChavePix === "cpf" ? unformatCPF(chavePix) : 
                   tipoChavePix === "telefone" ? unformatPhoneNumber(chavePix) : 
                   chavePix.trim(),
        ...(avatarUrl && { avatar_url: avatarUrl })
      };

      if (existingProfile) {
        // Se existe, atualizar
        const { error: updateError } = await supabase
          .from("profiles")
          .update(updateData)
          .eq("id", user?.id);

        if (updateError) throw updateError;
      } else {
        // Se não existe, criar
        const { error: insertError } = await supabase
          .from("profiles")
          .insert({ 
            id: user?.id,
            name: user?.name || user?.email?.split('@')[0] || 'Usuário',
            ...updateData
          });

        if (insertError) throw insertError;
      }

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      });

      // Invalidar cache para recarregar o perfil em tempo real
      await queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });

      // Buscar foto do WhatsApp automaticamente (se não tiver avatar)
      if (!updateData.avatar_url && !profile?.avatar_url && user?.id) {
        fetchAndSetAvatar(unformatPhoneNumber(whatsapp), user.id);
      }
      
      // Redirecionar de volta para o jogo (sem reload)
      navigate("/game/stick-hero");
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
              Preencha as informações para jogar 🎮
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-card rounded-lg shadow-lg p-6 sm:p-8 border space-y-6">
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Foto de Perfil <span className="text-red-500">*</span>
            </Label>
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={previewUrl || profile?.avatar_url} alt="Avatar" />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  {user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="relative">
                <input
                  type="file"
                  id="avatar-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isSaving}
                />
                <Label
                  htmlFor="avatar-upload"
                  className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                >
                  <Camera className="h-4 w-4" />
                  {previewUrl || profile?.avatar_url ? "Trocar Foto" : "Adicionar Foto"}
                </Label>
              </div>
            </div>
          </div>
          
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
            <Label htmlFor="city" className="flex items-center gap-2 text-sm font-medium">
              <MapPin className="h-4 w-4 text-primary" />
              Cidade <span className="text-red-500">*</span>
            </Label>
            <Input
              id="city"
              type="text"
              placeholder="Sua cidade"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={isSaving}
              className="h-12 text-base"
              autoComplete="address-level2"
              inputMode="text"
            />
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-semibold text-foreground">
              Chave PIX <span className="text-red-500">*</span>
            </h3>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="tipoChavePix" className="text-sm font-medium">
                  Tipo de Chave
                </Label>
                <Select 
                  value={tipoChavePix} 
                  onValueChange={handleTipoPixChange} 
                  disabled={isSaving}
                >
                  <SelectTrigger className="h-12 text-base">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent className="z-[110] bg-popover">
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="cpf">CPF</SelectItem>
                    <SelectItem value="telefone">Telefone</SelectItem>
                    <SelectItem value="aleatoria">Chave Aleatória</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="chavePix" className="text-sm font-medium">
                  Chave
                </Label>
                <Input
                  id="chavePix"
                  type="text"
                  placeholder={
                    tipoChavePix === "email" ? "seu@email.com" :
                    tipoChavePix === "cpf" ? "000.000.000-00" :
                    tipoChavePix === "telefone" ? "(00) 00000-0000" :
                    "Digite sua chave aleatória"
                  }
                  value={chavePix}
                  onChange={(e) => handlePixChange(e.target.value)}
                  onBlur={handlePixBlur}
                  disabled={isSaving}
                  className={`h-12 text-base ${pixError ? "border-destructive" : ""}`}
                />
                {pixError && <p className="text-sm text-destructive mt-1">{pixError}</p>}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button 
              type="button"
              onClick={handleSave}
              disabled={isSaving} 
              className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold"
              size="lg"
            >
              {isSaving ? "Salvando..." : "Salvar e Jogar 🎮"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
