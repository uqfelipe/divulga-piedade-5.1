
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

const DriverProfileHeader: React.FC<DriverProfileHeaderProps> = ({ driver }) => {
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const { isAdmin, isModerator } = useUserRoleById(driver.user_id);
  const avatarUrl = driver.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(driver.name)}&background=random`;

  return (
    <div className="relative">
      {/* Background vehicle photo */}
      {driver.vehicle_photo && (
        <div 
          className="absolute inset-0 -mx-4 h-48 bg-cover bg-center rounded-t-xl"
          style={{ backgroundImage: `url(${driver.vehicle_photo})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-background" />
        </div>
      )}
      
      {/* Content */}
      <div className="relative flex flex-col items-center pt-8">
        <Avatar 
          className="w-28 h-28 border-4 border-white rounded-full shadow-lg cursor-pointer transition-transform hover:scale-105"
          onClick={() => setIsImageViewerOpen(true)}
        >
          <AvatarImage 
            src={avatarUrl} 
            alt={driver.name} 
          />
          <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
        </Avatar>
        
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
        isOpen={isImageViewerOpen}
        onClose={() => setIsImageViewerOpen(false)}
        images={[avatarUrl]}
        initialIndex={0}
        alt={driver.name}
        productName={driver.name}
      />
    </div>
  );
};

export default DriverProfileHeader;
