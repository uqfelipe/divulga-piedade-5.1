

import React, { useState, useEffect } from 'react';
import { Star, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { DriverData } from '@/hooks/useDriverData';
import DriverContactButtons from './DriverContactButtons';
import ImageLightbox from '@/components/common/ImageLightbox';
import { RoleBadge } from '@/components/common/RoleBadge';
import { useUserRoleById } from '@/hooks/useUserRoleById';
import { useAuth } from '@/contexts/AuthContext';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DriverProfileHeaderProps {
  driver: DriverData;
  onRefresh?: () => void;
}

const defaultCover = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&h=400&fit=crop";

const DriverProfileHeader: React.FC<DriverProfileHeaderProps> = ({ driver, onRefresh }) => {
  const navigate = useNavigate();
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const { isAdmin, isModerator } = useUserRoleById(driver.user_id);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.email || !driver.id) {
      setIsOwner(false);
      return;
    }
    if (user.id === driver.user_id) {
      setIsOwner(true);
      return;
    }
    const checkEmail = async () => {
      const { data } = await supabase
        .from('drivers')
        .select('id')
        .eq('id', driver.id)
        .ilike('acesso_email', user.email!)
        .maybeSingle();
      setIsOwner(!!data);
    };
    checkEmail();
  }, [user, driver.id, driver.user_id]);
  const avatarUrl = driver.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(driver.name)}&background=random`;
  const coverUrl = driver.cover_image || defaultCover;

  return (
    <div className="relative">
      {/* Banner/Cover */}
      <div className="relative w-full h-48 md:h-64 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
          style={{ backgroundImage: `url(${coverUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-background" />
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-transparent" />
      </div>
      
      {/* Content overlapping banner */}
      <div className="relative flex items-end gap-4 -mt-16 px-4">
        <Avatar 
          className="w-28 h-28 border-4 border-background rounded-full shadow-lg cursor-pointer transition-transform hover:scale-105 shrink-0"
          onClick={() => setIsImageViewerOpen(true)}
        >
          <AvatarImage 
            src={avatarUrl} 
            alt={driver.name} 
          />
          <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
        </Avatar>
        
        <div className="flex flex-col pb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold leading-tight">{driver.name}</h1>
            {(isAdmin || isModerator) && (
              <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="md" />
            )}
          </div>
          
          <div className="flex items-center gap-1 mt-1">
            <span className="text-sm text-muted-foreground">Avaliação</span>
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 ml-1" />
            <span className="font-bold">{driver.rating}</span>
          </div>
        </div>
      </div>
      
      <div className="px-4 mt-3">
        <DriverContactButtons 
          phone={driver.phone}
          whatsapp={driver.whatsapp}
          available={driver.available}
        />

        {isOwner && (
          <div className="space-y-2 mt-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Switch
                className="data-[state=checked]:bg-green-500"
                id="driver-available"
                checked={driver.available !== false}
                disabled={isToggling}
                onCheckedChange={async (checked) => {
                  setIsToggling(true);
                  const { error } = await supabase
                    .from('drivers')
                    .update({ available: checked })
                    .eq('id', driver.id);
                  if (error) {
                    toast.error('Erro ao atualizar disponibilidade');
                  } else {
                    toast.success(checked ? 'Você está disponível!' : 'Você está indisponível');
                    onRefresh?.();
                  }
                  setIsToggling(false);
                }}
              />
              <Label htmlFor="driver-available" className="text-sm font-medium cursor-pointer">
                {driver.available !== false ? 'Disponível' : 'Indisponível'}
              </Label>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={() => navigate(`/driver/${driver.id}/edit`)}
            >
              <Settings className="w-4 h-4" />
              Editar perfil
            </Button>
          </div>
        )}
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
