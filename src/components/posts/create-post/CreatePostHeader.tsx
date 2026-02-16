
import React from 'react';
import { UserCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getOptimizedImageUrl } from '@/utils/imageOptimization';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { RoleBadge } from '@/components/common/RoleBadge';
import { useUserRoleById } from '@/hooks/useUserRoleById';

interface CreatePostHeaderProps {
  isAnonymous: boolean;
  userName: string;
  userUsername?: string;
  isVerified?: boolean;
  avatarUrl: string | null;
  userId?: string;
}

const CreatePostHeader: React.FC<CreatePostHeaderProps> = ({ 
  isAnonymous, 
  userName,
  userUsername,
  isVerified = false,
  avatarUrl,
  userId
}) => {
  const { isAdmin, isModerator } = useUserRoleById(userId);
  
  // Use the optimized image URL if available, otherwise generate a placeholder
  const displayAvatar = avatarUrl 
    ? getOptimizedImageUrl(avatarUrl) 
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=random`;

  return (
    <div className="flex items-center gap-3 mb-4">
      <Avatar className="w-10 h-10">
        {isAnonymous ? (
          <div className="h-full w-full bg-slate-200 flex items-center justify-center">
            <UserCircle className="h-6 w-6 text-gray-500" />
          </div>
        ) : (
          <>
            <AvatarImage 
              src={displayAvatar}
              alt={userName} 
            />
            <AvatarFallback>
              {userName.charAt(0)}
            </AvatarFallback>
          </>
        )}
      </Avatar>
      
      <div className="flex-1">
        {isAnonymous ? (
          <>
            <p className="font-semibold text-sm">Anônimo</p>
            <p className="text-xs text-muted-foreground">Publicação anônima</p>
          </>
        ) : (
          <>
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="font-semibold text-sm">
              {userName}
            </p>
            {isVerified && <VerifiedBadge size={14} />}
            {!isAnonymous && (isAdmin || isModerator) && (
              <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="sm" showIcon={true} />
            )}
          </div>
            {userUsername && (
              <p className="text-xs text-muted-foreground">@{userUsername}</p>
            )}
            <p className="text-xs text-muted-foreground">Publicação identificada</p>
          </>
        )}
      </div>
    </div>
  );
};

export default CreatePostHeader;
