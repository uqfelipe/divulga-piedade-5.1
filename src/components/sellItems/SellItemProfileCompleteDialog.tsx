import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, User, Upload } from "lucide-react";
import { 
  formatPhoneNumber, 
  unformatPhoneNumber, 
  validateWhatsApp 
} from "@/utils/phoneValidator";

interface SellItemProfileCompleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  currentWhatsapp?: string;
  currentAvatar?: string;
  currentName?: string;
  onProfileCompleted: () => void;
}

export function SellItemProfileCompleteDialog({
  open,
  onOpenChange,
  userId,
  currentWhatsapp,
  currentAvatar,
  currentName,
  onProfileCompleted,
}: SellItemProfileCompleteDialogProps) {
  const [whatsapp, setWhatsapp] = useState("");
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const needsAvatar = !currentAvatar;

  useEffect(() => {
    if (currentWhatsapp) {
      setWhatsapp(formatPhoneNumber(currentWhatsapp));
    }
    if (currentAvatar) {
      setPreviewUrl(currentAvatar);
    }
  }, [currentWhatsapp, currentAvatar]);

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
    if (!avatarFile) return null;
    
    try {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `${userId}/avatar-${Date.now()}.${fileExt}`;
      
      // Remove arquivo antigo se existir
      const { data: existingFiles } = await supabase.storage
        .from('avatars')
        .list(userId);
      
      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map(file => `${userId}/${file.name}`);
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
      console.error("Error uploading avatar:", error);
      return null;
    }
  };

  const handleSave = async () => {
    // Validação WhatsApp
    if (!whatsapp || whatsapp.trim().length < 14) {
      toast({
        title: "WhatsApp inválido",
        description: "Por favor, insira um número de WhatsApp válido com DDD",
        variant: "destructive",
      });
      return;
    }

    const whatsappValidationError = validateWhatsApp(whatsapp);
    if (whatsappValidationError) {
      setWhatsappError(whatsappValidationError);
      toast({
        title: "WhatsApp inválido",
        description: whatsappValidationError,
        variant: "destructive",
      });
      return;
    }

    // Validação Avatar (apenas se não tiver um)
    if (needsAvatar && !avatarFile) {
      toast({
        title: "Foto necessária",
        description: "Por favor, adicione uma foto de perfil",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);

      const updateData: { whatsapp: string; avatar_url?: string; updated_at: string } = {
        whatsapp: unformatPhoneNumber(whatsapp),
        updated_at: new Date().toISOString(),
      };

      // Upload avatar se fornecido
      if (avatarFile) {
        const uploadedUrl = await uploadAvatar();
        if (uploadedUrl) {
          updateData.avatar_url = uploadedUrl;
        } else {
          throw new Error("Falha ao fazer upload da foto");
        }
      }

      const { error } = await supabase
        .from("profiles")
        .update(updateData)
        .eq("id", userId);

      if (error) throw error;

      toast({
        title: "Perfil atualizado!",
        description: "Agora você pode publicar seu anúncio.",
      });

      onProfileCompleted();
      onOpenChange(false);
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível atualizar o perfil. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Complete seu perfil
          </DialogTitle>
          <DialogDescription>
            Para publicar um anúncio, você precisa completar seu perfil com WhatsApp
            {needsAvatar && " e uma foto"}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          {needsAvatar && (
            <div className="space-y-3">
              <Label>Foto de perfil *</Label>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={previewUrl} />
                  <AvatarFallback>
                    {currentName?.[0]?.toUpperCase() || <User className="h-8 w-8" />}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <Label
                    htmlFor="avatar-upload"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    {avatarFile ? "Alterar foto" : "Selecionar foto"}
                  </Label>
                  <Input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={isSaving}
                  />
                  {avatarFile && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Foto selecionada
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="whatsapp">
              <MessageCircle className="h-4 w-4 inline mr-1" />
              WhatsApp com DDD *
            </Label>
            <Input
              id="whatsapp"
              placeholder="(11) 98765-4321"
              value={whatsapp}
              onChange={(e) => handleWhatsAppChange(e.target.value)}
              onBlur={handleWhatsAppBlur}
              maxLength={15}
              disabled={isSaving}
              className={whatsappError ? "border-destructive" : ""}
            />
            {whatsappError && (
              <p className="text-xs text-destructive">{whatsappError}</p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Salvando..." : "Salvar e continuar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
