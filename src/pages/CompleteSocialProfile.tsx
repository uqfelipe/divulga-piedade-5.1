import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { parseCityFromDb, hasCityValue } from "@/utils/cityHelpers";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, Camera, Loader2 } from "lucide-react";
import { logger } from "@/utils/logger";
import { useAuth } from "@/contexts/AuthContext";
import { useProfileData } from "@/hooks/profile/useProfileData";
import LoadingScreen from "@/components/common/LoadingScreen";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import CityMultiSelect from "@/components/auth/CityMultiSelect";
import {
  formatPhoneNumber,
  unformatPhoneNumber,
  validateWhatsApp,
} from "@/utils/phoneValidator";
import { uploadImagem } from "@/services/uploadImage";

export default function CompleteSocialProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { profile, isLoading: isLoadingProfile } = useProfileData();
  const { toast } = useToast();

  const [whatsapp, setWhatsapp] = useState("");
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [cityError, setCityError] = useState(false);

  // Consider avatar from profile OR from social login metadata
  const existingAvatar = profile?.avatar_url || user?.avatarUrl || null;
  const needsWhatsapp = !profile?.whatsapp;
  const needsAvatar = !existingAvatar;
  const needsCity = !hasCityValue(profile?.city);

  useEffect(() => {
    if (profile) {
      if (profile.whatsapp) setWhatsapp(formatPhoneNumber(profile.whatsapp));
      if (hasCityValue(profile.city)) setSelectedCities(parseCityFromDb(profile.city));
    }
    // Set preview from existing avatar (profile or social)
    if (!avatarFile) {
      setPreviewUrl(existingAvatar || "");
    }
  }, [profile, avatarFile, existingAvatar]);

  // If profile is complete, redirect home
  useEffect(() => {
    if (profile && !needsWhatsapp && !needsAvatar && !needsCity) {
      navigate("/", { replace: true });
    }
  }, [profile, needsWhatsapp, needsAvatar, needsCity, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    let hasError = false;

    if (needsWhatsapp) {
      if (!whatsapp.trim()) {
        setWhatsappError("WhatsApp é obrigatório.");
        hasError = true;
      } else {
        const err = validateWhatsApp(whatsapp);
        if (err) { setWhatsappError(err); hasError = true; }
      }
    }

    if (selectedCities.length === 0) {
      setCityError(true);
      hasError = true;
    }

    // Only require photo upload if no existing avatar at all
    if (!existingAvatar && !avatarFile) {
      toast({ title: "Foto obrigatória", description: "Adicione uma foto de perfil.", variant: "destructive" });
      hasError = true;
    }

    if (hasError) return;

    setIsSaving(true);
    try {
      let avatarUrl: string | null = null;
      if (avatarFile && user) {
        const { url } = await uploadImagem(avatarFile, "avatars", user.id, "avatar");
        avatarUrl = `${url}?t=${Date.now()}`;
      }

      const updateData: Record<string, any> = {
        city: selectedCities as any,
      };
      if (needsWhatsapp && whatsapp) {
        updateData.whatsapp = unformatPhoneNumber(whatsapp);
      }
      if (avatarUrl) {
        // User uploaded a new photo
        updateData.avatar_url = avatarUrl;
      } else if (existingAvatar && !profile?.avatar_url) {
        // Has social avatar but not saved in profile yet — persist it
        updateData.avatar_url = existingAvatar;
      }

      // Use upsert to handle both cases (profile exists or not)
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: user!.id,
          name: user?.name || "Usuário",
          email: user?.email || "",
          ...updateData,
        }, { onConflict: "id" });

      if (error) throw error;

      // Double-check: verify city was actually saved
      const { data: savedProfile } = await supabase
        .from("profiles")
        .select("city, whatsapp, avatar_url")
        .eq("id", user!.id)
        .maybeSingle();

      if (!savedProfile?.city) {
        logger.error("City not persisted after upsert, retrying with direct update");
        const { error: retryError } = await supabase
          .from("profiles")
          .update({ city: updateData.city, whatsapp: updateData.whatsapp, avatar_url: updateData.avatar_url })
          .eq("id", user!.id);
        if (retryError) throw retryError;
      }

      toast({ title: "Perfil atualizado!", description: "Suas informações foram salvas." });
      await queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      navigate("/", { replace: true });
    } catch (err) {
      logger.error("Erro ao completar perfil social:", err);
      toast({ title: "Erro ao salvar", description: "Tente novamente.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingProfile) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center">
      <div className="container max-w-md mx-auto px-4 py-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-foreground">Complete seu perfil</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Preencha as informações abaixo para continuar.
          </p>
        </div>

        <div className="bg-card rounded-2xl shadow-lg p-6 border space-y-5">
          {/* Avatar — show if no existing avatar, or allow changing */}
          <div className="flex flex-col items-center gap-3">
            <Label className="text-sm font-medium">
              Foto de perfil {needsAvatar && <span className="text-destructive">*</span>}
            </Label>
            <Avatar className="h-20 w-20">
              <AvatarImage src={previewUrl} alt="Avatar" />
              <AvatarFallback className="bg-primary/10 text-primary text-xl">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="relative">
              <input type="file" id="social-avatar" className="hidden" accept="image/*" onChange={handleFileChange} disabled={isSaving} />
              <Label htmlFor="social-avatar" className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm">
                <Camera className="h-4 w-4" />
                {existingAvatar ? "Trocar Foto" : "Adicionar Foto"}
              </Label>
            </div>
          </div>

          {/* WhatsApp */}
          {needsWhatsapp && (
            <div className="space-y-2">
              <Label htmlFor="social-whatsapp" className="flex items-center gap-2 text-sm font-medium">
                <MessageCircle className="h-4 w-4 text-primary" />
                WhatsApp <span className="text-destructive">*</span>
              </Label>
              <Input
                id="social-whatsapp"
                type="tel"
                placeholder="(00) 00000-0000"
                value={whatsapp}
                onChange={(e) => { setWhatsapp(formatPhoneNumber(e.target.value)); setWhatsappError(null); }}
                onBlur={() => { if (whatsapp.trim()) setWhatsappError(validateWhatsApp(whatsapp)); }}
                disabled={isSaving}
                className={`h-12 text-base rounded-xl ${whatsappError ? "border-destructive" : ""}`}
                inputMode="tel"
              />
              {whatsappError && <p className="text-xs text-destructive">{whatsappError}</p>}
            </div>
          )}

          {/* City */}
          <CityMultiSelect
            value={selectedCities}
            onChange={(v) => { setSelectedCities(v); setCityError(false); }}
            disabled={isSaving}
            error={cityError}
          />

          <Button onClick={handleSave} disabled={isSaving} className="w-full h-12 rounded-xl text-base font-medium">
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : "Salvar e Continuar"}
          </Button>
        </div>
      </div>
    </div>
  );
}
