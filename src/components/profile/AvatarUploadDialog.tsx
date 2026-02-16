
import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Upload } from "lucide-react";

export interface AvatarUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  previewUrl: string;
  name: string;
  loading: boolean;
  hasFile: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  onAvatarUploaded: () => void;
}

const AvatarUploadDialog: React.FC<AvatarUploadDialogProps> = ({
  open,
  onOpenChange,
  previewUrl,
  name,
  loading,
  hasFile,
  onFileChange,
  onUpload,
  onAvatarUploaded
}) => {
  const handleUpload = async () => {
    await onUpload();
    onAvatarUploaded();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Atualizar Foto de Perfil</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center space-y-6 py-4">
          <Avatar className="w-32 h-32">
            <AvatarImage src={previewUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`} />
            <AvatarFallback>{name?.charAt(0) || "U"}</AvatarFallback>
          </Avatar>
          
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="avatar" className="sr-only">Foto de Perfil</Label>
            <div className="flex items-center justify-center">
              <Label 
                htmlFor="avatar"
                className="flex items-center justify-center gap-2 cursor-pointer bg-muted hover:bg-muted/80 text-muted-foreground px-4 py-2 rounded-md transition-colors"
              >
                <Upload className="w-4 h-4" />
                Escolher imagem
              </Label>
              <input 
                id="avatar"
                type="file"
                accept="image/*"
                onChange={onFileChange}
                className="hidden"
              />
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button 
            type="button" 
            onClick={handleUpload} 
            disabled={!hasFile || loading}
          >
            {loading ? "Enviando..." : "Enviar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AvatarUploadDialog;
