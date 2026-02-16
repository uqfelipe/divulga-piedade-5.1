
import React, { useState } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Calendar, MapPin, User, Heart, Book, Instagram, Camera } from "lucide-react";
import { Profile } from "@/hooks/profile/useProfileData";
import { VerifiedBadge } from "@/components/common/VerifiedBadge";
import { RoleBadge } from "@/components/common/RoleBadge";
import { Card, CardContent } from "@/components/ui/card";
import ImageLightbox from "@/components/common/ImageLightbox";
import { useUserRoleById } from "@/hooks/useUserRoleById";

interface UserProfileHeaderProps {
  profile: Profile;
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

  return (
    <>
      <div className="w-full">
        <div className="flex flex-col items-center relative">
          {/* Avatar - positioned over cover */}
          <div className="relative mb-6">
            <div className="relative group">
              <Avatar 
                key={avatarUrl}
                className="w-40 h-40 border-[6px] border-background shadow-2xl ring-2 ring-primary/20 cursor-pointer transition-all duration-300 hover:ring-primary/40 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] group-hover:scale-105"
                onClick={() => setIsLightboxOpen(true)}
              >
                <AvatarImage src={avatarUrl} alt={displayName} className="object-cover" />
                <AvatarFallback className="text-4xl font-bold bg-gradient-to-br from-primary/20 to-primary/10 text-primary">
                  {displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              
              {/* Decorative glow effect */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/30 to-transparent blur-xl -z-10 opacity-50" />
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer"
                onClick={() => setIsLightboxOpen(true)}
              >
                <Camera className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
          
          {/* User info */}
          <div className="text-center w-full max-w-md">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <h2 className="text-3xl font-bold text-foreground">{displayName}</h2>
              {profile.is_verified && <VerifiedBadge size={20} />}
            </div>
            
            {profile.username && (
              <p className="text-muted-foreground mt-1">@{profile.username}</p>
            )}
            
            {(isAdmin || isModerator) && (
              <div className="mt-3 flex justify-center">
                <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="md" showIcon={true} showLabel={true} />
              </div>
            )}
            
            {profile.bio && (
              <p className="text-center text-sm text-muted-foreground mt-4 max-w-md italic leading-relaxed">
                "{profile.bio}"
              </p>
            )}
            
            <div className="grid grid-cols-2 gap-3 mt-6 w-full max-w-md">
              {age && (
                <div className="flex items-center justify-center p-3 bg-gradient-to-br from-secondary/60 to-secondary/30 rounded-lg shadow-sm">
                  <Calendar className="h-4 w-4 mr-2 text-primary" />
                  <span className="text-sm font-medium">{age} anos</span>
                </div>
              )}
              
              {profile.gender && (
                <div className="flex items-center justify-center p-3 bg-gradient-to-br from-secondary/60 to-secondary/30 rounded-lg shadow-sm">
                  <User className="h-4 w-4 mr-2 text-primary" />
                  <span className="text-sm font-medium">{profile.gender}</span>
                </div>
              )}
              
              {profile.relationship_status && (
                <div className="flex items-center justify-center p-3 bg-gradient-to-br from-secondary/60 to-secondary/30 rounded-lg shadow-sm">
                  <Heart className="h-4 w-4 mr-2 text-primary" />
                  <span className="text-sm font-medium">{profile.relationship_status}</span>
                </div>
              )}
              
              {profile.religion && (
                <div className="flex items-center justify-center p-3 bg-gradient-to-br from-secondary/60 to-secondary/30 rounded-lg shadow-sm">
                  <Book className="h-4 w-4 mr-2 text-primary" />
                  <span className="text-sm font-medium">{profile.religion}</span>
                </div>
              )}
              
              {profile.city && (
                <div className="flex items-center justify-center p-3 bg-gradient-to-br from-secondary/60 to-secondary/30 rounded-lg shadow-sm col-span-2">
                  <MapPin className="h-4 w-4 mr-2 text-primary" />
                  <span className="text-sm font-medium">
                    {profile.city}{profile.neighborhood && `, ${profile.neighborhood}`}
                  </span>
                </div>
              )}
              
              {profile.instagram && (
                <div className="flex items-center justify-center p-3 bg-gradient-to-br from-secondary/60 to-secondary/30 rounded-lg shadow-sm col-span-2">
                  <Instagram className="h-4 w-4 mr-2 text-primary" />
                  <a 
                    href={`https://instagram.com/${profile.instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium hover:text-primary transition-colors"
                  >
                    @{profile.instagram.replace('@', '')}
                  </a>
                </div>
              )}
            </div>
          </div>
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
