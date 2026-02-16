import React, { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CoverUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  previewUrl: string | null;
  loading: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  hasFile: boolean;
}

const CoverUploadDialog: React.FC<CoverUploadDialogProps> = ({
  open,
  onOpenChange,
  previewUrl,
  loading,
  onFileChange,
  onUpload,
  hasFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Foto de Capa</DialogTitle>
          <DialogDescription>
            Escolha uma imagem para personalizar a capa do seu perfil. Recomendamos imagens com proporção 3:1.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Preview Area */}
          <div
            className={cn(
              "relative w-full h-48 rounded-lg border-2 border-dashed overflow-hidden",
              previewUrl ? "border-primary" : "border-muted-foreground/25"
            )}
          >
            {previewUrl ? (
              <div className="relative w-full h-full group">
                <img
                  src={previewUrl}
                  alt="Preview da capa"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleClick}
                    disabled={loading}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Trocar Imagem
                  </Button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleClick}
                disabled={loading}
                className="w-full h-full flex flex-col items-center justify-center gap-2 hover:bg-muted/50 transition-colors"
              >
                <ImageIcon className="w-12 h-12 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Clique para selecionar uma imagem
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG ou WEBP (máx. 5MB)
                </p>
              </button>
            )}
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            onChange={onFileChange}
            className="hidden"
            disabled={loading}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={onUpload}
            disabled={!hasFile || loading}
            className="bg-primary hover:bg-primary/90"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Enviando...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Salvar Capa
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CoverUploadDialog;
