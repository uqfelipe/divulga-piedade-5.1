
import React, { useState } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Camera, Crown, ShieldCheck } from "lucide-react";
import { VerifiedBadge } from "@/components/common/VerifiedBadge";
import { RoleBadge } from "@/components/common/RoleBadge";
import ImageLightbox from "@/components/common/ImageLightbox";
import { useUserRoleById } from "@/hooks/useUserRoleById";
import { isVerifiedActive } from "@/utils/verifiedStatus";

// Tipo mínimo necessário para o componente — compatível com Profile completo e PublicProfile
interface PublicProfileMinimal {
  id: string;
  name?: string | null;
  username?: string | null;
  avatar_url?: string | null;
  is_verified?: boolean | null;
  verified_expires_at?: string | null;
}

interface UserProfileHeaderProps {
  profile: PublicProfileMinimal;
  displayName: string;
  avatarUrl: string;
  age: number | null;
}

const UserProfileHeader: React.FC<UserProfileHeaderProps> = ({
  profile,
  displayName,
  avatarUrl,
  age
}) => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const { isAdmin, isModerator } = useUserRoleById(profile.id);
  const isVerified = isVerifiedActive(profile.is_verified, profile.verified_expires_at);

  return (
    <>
      <div className="w-full">
        <div className="flex flex-col items-center relative">
          {/* Avatar */}
          <div className="relative mb-4">
            <div className="relative group">
              <Avatar 
                key={avatarUrl}
                className="w-32 h-32 border-4 border-background shadow-xl cursor-pointer transition-all duration-300 hover:shadow-2xl group-hover:scale-105"
                onClick={() => setIsLightboxOpen(true)}
              >
                <AvatarImage src={avatarUrl} alt={displayName} className="object-cover" />
                <AvatarFallback className="text-3xl font-bold bg-primary/20 text-primary">
                  {displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer"
                onClick={() => setIsLightboxOpen(true)}
              >
                <Camera className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
          
          {/* Name + Verified */}
          <div className="flex items-center gap-1">
            <h1 className="text-xl font-bold text-foreground">{displayName}</h1>
            {profile.is_verified && <VerifiedBadge size={18} />}
          </div>

          {/* Username */}
          {profile.username && (
            <p className="text-muted-foreground text-sm mt-0.5">@{profile.username}</p>
          )}
          
          {/* Plan Badge */}
          <div className={`mt-2 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
            isVerified
              ? 'bg-green-500/10 text-green-600'
              : 'bg-muted text-muted-foreground'
          }`}>
            {isVerified ? (
              <>
                <Crown className="w-3.5 h-3.5" />
                Plano Verificado
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                Plano Free
              </>
            )}
          </div>

          {/* Role Badge */}
          {(isAdmin || isModerator) && (
            <div className="mt-2">
              <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="md" showIcon={true} showLabel={true} />
            </div>
          )}
        </div>
      </div>

      <ImageLightbox
        images={[avatarUrl]}
        initialIndex={0}
        alt={displayName}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        productName={displayName}
      />
    </>
  );
};

export default UserProfileHeader;
