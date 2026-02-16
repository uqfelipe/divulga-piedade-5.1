
import React from "react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Profile } from "@/hooks/profile/useProfileData";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProfileIncompleteAlertProps {
  profile: Profile | null;
}

const ProfileIncompleteAlert: React.FC<ProfileIncompleteAlertProps> = ({ profile }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const isProfileComplete = () => {
    if (!profile) return false;
    
    const requiredFields = [
      profile.name,
      profile.cpf,
      profile.whatsapp,
      profile.city,
      profile.neighborhood,
      profile.bio,
      profile.birthday,
      profile.gender
    ];
    
    return requiredFields.every(field => field && field.toString().trim() !== '');
  };

  const isCurrentUserProfile = () => {
    return user && profile && user.id === profile.id;
  };

  const handleCompleteProfile = () => {
    navigate("/edit-profile");
  };

  if (isProfileComplete()) {
    return null;
  }

  return (
    <Alert variant="default" className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
      <AlertCircle className="h-4 w-4 text-amber-600" />
      <AlertTitle className="text-amber-600">Perfil incompleto</AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <span>
          {isCurrentUserProfile() 
            ? "Seu perfil está incompleto. Algumas informações estão faltando."
            : "Este usuário ainda não completou seu perfil. Algumas informações podem estar faltando."}
        </span>
        
        {isCurrentUserProfile() && (
          <Button 
            variant="outline" 
            size="sm" 
            className="self-start mt-2"
            onClick={handleCompleteProfile}
          >
            Completar perfil
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
};

export default ProfileIncompleteAlert;
