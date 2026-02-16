import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

interface BusinessImageUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: 'avatar' | 'cover';
  currentImage?: string;
  businessName: string;
  onUpload: (file: File) => Promise<string | null>;
  uploading: boolean;
}

const BusinessImageUploadDialog: React.FC<BusinessImageUploadDialogProps> = ({
  open,
  onOpenChange,
  type,
  currentImage,
  businessName,
  onUpload,
  uploading
}) => {
  const [previewUrl, setPreviewUrl] = useState<string>(currentImage || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };
  
  const handleUpload = async () => {
    if (!selectedFile) return;
    
    const result = await onUpload(selectedFile);
    if (result) {
      onOpenChange(false);
      setSelectedFile(null);
      window.location.reload();
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {type === 'avatar' ? 'Atualizar Logo' : 'Atualizar Foto de Capa'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {type === 'avatar' ? (
            <div className="flex justify-center py-4">
              <Avatar className="w-32 h-32">
                <AvatarImage src={previewUrl} />
                <AvatarFallback className="text-4xl">
                  {businessName.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
          ) : (
            <div className="w-full h-48 bg-muted rounded-lg overflow-hidden">
              {previewUrl ? (
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
            </div>
          )}
          
          <div className="flex justify-center">
            <Label 
              htmlFor={`${type}-upload`}
              className="flex items-center gap-2 cursor-pointer bg-muted hover:bg-muted/80 px-4 py-2 rounded-md transition-colors"
            >
              <Upload className="w-4 h-4" />
              Escolher imagem
            </Label>
            <input
              id={`${type}-upload`}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          
          <div className="flex gap-2 justify-end">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={uploading}
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
            >
              {uploading ? 'Enviando...' : 'Salvar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BusinessImageUploadDialog;
