
import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { DriverData } from '@/hooks/useDriverData';
import DriverContactButtons from './DriverContactButtons';
import ImageLightbox from '@/components/common/ImageLightbox';
import { RoleBadge } from '@/components/common/RoleBadge';
import { useUserRoleById } from '@/hooks/useUserRoleById';

interface DriverProfileHeaderProps {
  driver: DriverData;
}

const defaultCover = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&h=400&fit=crop";

const DriverProfileHeader: React.FC<DriverProfileHeaderProps> = ({ driver }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const { isAdmin, isModerator } = useUserRoleById(driver.user_id);
  const avatarUrl = driver.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(driver.name)}&background=random`;
  const coverUrl = driver.cover_image || defaultCover;

  const lightboxImages = [avatarUrl, ...(driver.vehicle_photo ? [driver.vehicle_photo] : [])];

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <div className="relative">
      {/* Banner/Cover */}
      <div className="relative w-full h-52 md:h-72 overflow-visible">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${coverUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent via-40% to-background" />
        <div className="absolute -bottom-1 left-0 right-0 h-32 bg-gradient-to-t from-background via-background/90 via-30% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-transparent" />
      </div>
      
      {/* Content overlapping banner */}
      <div className="relative flex flex-col items-center -mt-16">
        <div className="flex items-end gap-3">
          {driver.vehicle_photo && (
            <Avatar 
              className="w-20 h-20 border-[3px] border-background rounded-full shadow-md cursor-pointer transition-transform hover:scale-105"
              onClick={() => openLightbox(1)}
            >
              <AvatarImage 
                src={driver.vehicle_photo} 
                alt="Veículo" 
              />
              <AvatarFallback>🚗</AvatarFallback>
            </Avatar>
          )}
          <Avatar 
            className="w-28 h-28 border-4 border-background rounded-full shadow-lg cursor-pointer transition-transform hover:scale-105"
            onClick={() => openLightbox(0)}
          >
            <AvatarImage 
              src={avatarUrl} 
              alt={driver.name} 
            />
            <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
        
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mt-3">
            <h1 className="text-2xl font-bold">{driver.name}</h1>
            {(isAdmin || isModerator) && (
              <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="md" />
            )}
          </div>
          
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
            <span className="font-bold text-lg">{driver.rating}</span>
          </div>
        </div>
        
        <DriverContactButtons 
          phone={driver.phone}
          whatsapp={driver.whatsapp}
        />
      </div>

      <ImageLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={lightboxImages}
        initialIndex={lightboxIndex}
        alt={driver.name}
        productName={driver.name}
      />
    </div>
  );
};

export default DriverProfileHeader;
