
import React, { useState } from 'react';
import ImageLightbox from '@/components/common/ImageLightbox';

interface PhotosSectionProps {
  business: any;
}

const PhotosSection: React.FC<PhotosSectionProps> = ({ business }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const photos = business?.fotos || [];
  
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold mb-3">Fotos</h2>
      {photos && photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {photos.map((image: string, index: number) => (
            <div 
              key={index} 
              className="aspect-square bg-slate-100 rounded-md overflow-hidden cursor-pointer"
              onClick={() => setSelectedImage(image)}
            >
              <img 
                src={image} 
                alt={`${business.name} - Imagem ${index + 1}`} 
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          Nenhuma foto disponível
        </div>
      )}
      
      {selectedImage && (
        <ImageLightbox 
          images={photos}
          initialIndex={photos.indexOf(selectedImage)}
          alt={`${business.name} - Fotos`}
          isOpen={!!selectedImage}
          onClose={() => setSelectedImage(null)}
          productName={business.name}
        />
      )}
    </div>
  );
};

export default PhotosSection;
