import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Camera, ImagePlus, Trash2, Loader2, Store } from 'lucide-react';
import type { StoreBusiness } from '@/hooks/useManageStore';

interface ManageStorePhotosProps {
  business: StoreBusiness;
  onUploadAvatar: (file: File) => Promise<string | null>;
  onUploadCover: (file: File) => Promise<string | null>;
  onAddGalleryPhoto: (file: File) => Promise<string | null>;
  onRemoveGalleryPhoto: (url: string) => Promise<boolean>;
  saving: boolean;
}

const ManageStorePhotos: React.FC<ManageStorePhotosProps> = ({
  business, onUploadAvatar, onUploadCover, onAddGalleryPhoto, onRemoveGalleryPhoto, saving
}) => {
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const photos = Array.isArray(business.fotos) ? business.fotos as string[] : [];

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>, handler: (file: File) => Promise<any>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handler(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Avatar */}
      <Card className="p-3 sm:p-4">
        <h3 className="font-semibold text-foreground mb-3">Logo / Avatar</h3>
        <div className="flex items-center gap-4">
          <Avatar className="w-20 h-20 border-2 border-border">
            <AvatarImage src={business.avatar_url || ''} alt={business.name} />
            <AvatarFallback className="bg-primary/10 text-primary text-xl">
              <Store className="w-8 h-8" />
            </AvatarFallback>
          </Avatar>
          <div>
            <Button variant="outline" size="sm" onClick={() => avatarRef.current?.click()} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Camera className="w-4 h-4 mr-1" />}
              Alterar logo
            </Button>
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e, onUploadAvatar)} />
          </div>
        </div>
      </Card>

      {/* Cover */}
      <Card className="p-3 sm:p-4">
        <h3 className="font-semibold text-foreground mb-3">Foto de Capa</h3>
        <div className="relative rounded-lg overflow-hidden border border-border bg-muted h-40">
          {business.cover_image ? (
            <img src={business.cover_image} alt="Capa" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <ImagePlus className="w-8 h-8" />
            </div>
          )}
        </div>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => coverRef.current?.click()} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Camera className="w-4 h-4 mr-1" />}
          Alterar capa
        </Button>
        <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e, onUploadCover)} />
      </Card>

      {/* Gallery */}
      <Card className="p-3 sm:p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">Galeria de Fotos ({photos.length})</h3>
          <Button variant="outline" size="sm" onClick={() => galleryRef.current?.click()} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <ImagePlus className="w-4 h-4 mr-1" />}
            Adicionar
          </Button>
          <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e, onAddGalleryPhoto)} />
        </div>
        {photos.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">Nenhuma foto na galeria</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {photos.map((photo, i) => (
              <div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-border">
                <img src={photo} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => onRemoveGalleryPhoto(photo)}
                  disabled={saving}
                  className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default ManageStorePhotos;
