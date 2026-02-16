
import React from 'react';
import { Tag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useUserAvatar } from '@/hooks/useUserAvatar';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { useToast } from '@/hooks/use-toast';

const CreateSellItemCard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { avatarUrl: profileAvatar } = useUserAvatar(user?.id);
  const { profile } = useProfileData();
  const { toast } = useToast();
  
  const displayName = user?.user_metadata?.name || user?.email?.split('@')[0] || "Usuário";
  // Prioriza avatar do perfil sobre o do Google
  const displayAvatar = profileAvatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(displayName) + '&background=random';
  
  const handleNavigateToCreateSellItem = () => {
    // Verificar apenas WhatsApp e Avatar - campos essenciais
    const hasWhatsapp = profile?.whatsapp && profile.whatsapp.trim().length > 0;
    const hasAvatar = profile?.avatar_url && profile.avatar_url.trim().length > 0;
    
    // Se não tiver WhatsApp ou Avatar, bloquear e pedir para completar
    if (!hasWhatsapp || !hasAvatar) {
      toast({
        title: "Complete seu perfil",
        description: "Adicione WhatsApp e uma foto de perfil antes de anunciar.",
        variant: "destructive",
      });
      navigate('/complete-sell-profile');
      return;
    }
    
    // Tem WhatsApp e Avatar - permitir criação (outras validações são feitas na página)
    navigate('/create-sell-item');
  };

  const handleNavigateToMySellItems = () => {
    navigate('/my-sell-items');
  };

  return (
    <Card className="mb-6 mt-4">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-10 h-10">
            <AvatarImage src={displayAvatar} alt={displayName} />
            <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          
          <div className="w-full">
            <p className="font-semibold text-sm">Olá! {displayName}</p>
            <p className="text-xs text-muted-foreground">O que você gostaria de anunciar hoje?</p>
          </div>
        </div>
        
        <div className="flex border-t pt-3 gap-2">
          <Button 
            variant="ghost" 
            className="flex-1 rounded-full"
            onClick={handleNavigateToCreateSellItem}
          >
            <Tag className="h-5 w-5 mr-2" />
            Anunciar Item
          </Button>
          
          <Button 
            variant="ghost" 
            className="flex-1 rounded-full"
            onClick={handleNavigateToMySellItems}
          >
            Meus Anúncios
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CreateSellItemCard;
