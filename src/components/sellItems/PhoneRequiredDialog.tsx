import { useState } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Phone } from "lucide-react";
import { logger } from "@/utils/logger";

interface PhoneRequiredDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onPhoneSaved: () => void;
}

export function PhoneRequiredDialog({
  open,
  onOpenChange,
  userId,
  onPhoneSaved,
}: PhoneRequiredDialogProps) {
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    // Validação básica
    if (!phone || phone.length < 10) {
      toast({
        title: "Telefone inválido",
        description: "Por favor, insira um telefone válido com DDD",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);

      const { error } = await supabase
        .from("profiles")
        .update({ whatsapp: phone })
        .eq("id", userId);

      if (error) throw error;

      toast({
        title: "Telefone salvo!",
        description: "Agora você pode publicar seu anúncio.",
      });

      onPhoneSaved();
      onOpenChange(false);
      setPhone("");
    } catch (error) {
      logger.error("Erro ao salvar telefone:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o telefone. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Telefone necessário
          </DialogTitle>
          <DialogDescription>
            Para publicar um anúncio, você precisa adicionar um telefone de contato.
            Isso permite que os interessados entrem em contato com você.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Telefone com DDD</Label>
            <Input
              id="phone"
              placeholder="(11) 98765-4321"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={15}
              disabled={isSaving}
            />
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
            {isSaving ? "Salvando..." : "Salvar telefone"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
