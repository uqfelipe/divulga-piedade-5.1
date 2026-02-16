import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, UserX } from 'lucide-react';
import { getOptimizedImageUrl } from '@/utils/imageOptimization';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { RoleBadge } from '@/components/common/RoleBadge';
import { useUserRoleById } from '@/hooks/useUserRoleById';

interface PostCardHeaderProps {
  author: string;
  username?: string;
  date: string;
  isFavorite: boolean;
  onFavoriteToggle: () => void;
  isAnonymous?: boolean;
  isCurrentUserAuthor?: boolean;
  authorAvatar?: string | null;
  isVerified?: boolean;
  authorId?: string | null;
  children?: React.ReactNode;
}

export const PostCardHeader: React.FC<PostCardHeaderProps> = ({ 
  author,
  username,
  date,
  isFavorite,
  onFavoriteToggle,
  isAnonymous = false,
  isCurrentUserAuthor = false,
  authorAvatar = null,
  isVerified = false,
  authorId = null,
  children
}) => {
  const navigate = useNavigate();
  const { isAdmin, isModerator } = useUserRoleById(authorId || undefined);
  
  const displayAvatar = isAnonymous ? null : (
    authorAvatar 
      ? getOptimizedImageUrl(authorAvatar) 
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(author)}&background=random`
  );

  const handleNavigateToProfile = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAnonymous || !authorId) return;
    
    if (username) {
      navigate(`/u/${username}`);
    } else {
      navigate(`/user/${authorId}`);
    }
  };

  return (
    <div className="p-4 flex justify-between items-start">
      <div className="flex gap-2">
        <Avatar 
          className={`w-10 h-10 ${!isAnonymous && authorId ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
          onClick={handleNavigateToProfile}
        >
          {isAnonymous ? (
            <div className="h-full w-full bg-slate-200 flex items-center justify-center">
              <UserX className="h-6 w-6 text-gray-500" />
            </div>
          ) : (
            <>
              <AvatarImage src={displayAvatar || ''} alt={author} />
              <AvatarFallback>{author.charAt(0).toUpperCase()}</AvatarFallback>
            </>
          )}
        </Avatar>
        <div className="flex-1">
          {isAnonymous ? (
            <p className="font-semibold text-sm">{author}</p>
          ) : (
            <>
              <div className="flex items-center gap-1.5 flex-wrap">
                <p 
                  className="font-semibold text-sm cursor-pointer hover:underline"
                  onClick={handleNavigateToProfile}
                >
                  {author}
                </p>
                {isVerified && <VerifiedBadge size={14} />}
                {!isAnonymous && (isAdmin || isModerator) && (
                  <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="sm" showIcon={true} />
                )}
              </div>
              {username && (
                <p className="text-xs text-muted-foreground">@{username}</p>
              )}
            </>
          )}
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {children}
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8"
          onClick={onFavoriteToggle}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-primary text-primary' : ''}`} />
        </Button>
      </div>
    </div>
  );
};
