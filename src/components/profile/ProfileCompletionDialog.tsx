import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, MapPin } from "lucide-react";
import { Profile } from "@/hooks/profile/useProfileData";
import { 
  formatPhoneNumber, 
  unformatPhoneNumber, 
  validateWhatsApp 
} from "@/utils/phoneValidator";

interface ProfileCompletionDialogProps {
  open: boolean;
  profile: Profile | null;
  userId: string;
  onComplete: () => void;
}

export function ProfileCompletionDialog({
  open,
  profile,
  userId,
  onComplete,
}: ProfileCompletionDialogProps) {
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [chavePix, setChavePix] = useState("");
  const [tipoChavePix, setTipoChavePix] = useState("email");
  const [isSaving, setIsSaving] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open && profile) {
      setWhatsapp(profile.whatsapp ? formatPhoneNumber(profile.whatsapp) : "");
      setCity(profile.city || "");
      setChavePix(profile.chave_pix || "");
      setWhatsappError(null);
    }
  }, [open, profile]);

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

      const { error } = await supabase
        .from("profiles")
        .update({ 
          whatsapp: unformatPhoneNumber(whatsapp),
          city: city.trim(),
          chave_pix: chavePix.trim(),
        })
        .eq("id", userId);

      if (error) throw error;

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram salvas com sucesso.",
      });

      onComplete();
    } catch (error) {
      console.error("Erro ao completar perfil:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as informações. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };
  if (!open) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[100] bg-gradient-to-br from-primary/5 via-background to-secondary/5 overflow-y-auto"
      style={{ 
        pointerEvents: 'auto',
        touchAction: 'auto'
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
    >
      <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          {/* Accessibility titles (hidden visually but available to screen readers) */}
          <div className="sr-only">
            <h2 id="dialog-title">Complete seu perfil</h2>
            <p id="dialog-description">Preencha as informações para continuar jogando.</p>
          </div>
          
          <div className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              Complete seu perfil
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Preencha as informações para jogar 🎮
            </p>
          </div>
          
          <div className="space-y-4 bg-card rounded-lg shadow-lg p-4 sm:p-6 border">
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
                style={{ 
                  pointerEvents: 'auto',
                  touchAction: 'auto'
                }}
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
                style={{ 
                  pointerEvents: 'auto',
                  touchAction: 'auto'
                }}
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
                    onValueChange={setTipoChavePix} 
                    disabled={isSaving}
                  >
                    <SelectTrigger 
                      className="h-12 text-base"
                      style={{ 
                        pointerEvents: 'auto',
                        touchAction: 'auto'
                      }}
                    >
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
                    onChange={(e) => setChavePix(e.target.value)}
                    disabled={isSaving}
                    className="h-12 text-base"
                    style={{ 
                      pointerEvents: 'auto',
                      touchAction: 'auto'
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button 
                type="button"
                onClick={handleSave}
                disabled={isSaving} 
                className="w-full h-12 sm:h-14 text-base sm:text-lg font-semibold touch-manipulation"
                size="lg"
                style={{ 
                  pointerEvents: 'auto',
                  touchAction: 'auto'
                }}
              >
                {isSaving ? "Salvando..." : "Salvar e Jogar 🎮"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
