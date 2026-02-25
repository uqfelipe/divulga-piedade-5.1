import React, { useEffect, useState, memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { VerifiedBadge } from './common/VerifiedBadge';
import { RoleBadge } from './common/RoleBadge';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import { cityToDisplay } from '@/utils/cityHelpers';

interface UserCardProps {
  user: {
    id: number | string;
    name: string;
    username?: string;
    avatar: string;
    is_hidden?: boolean;
    is_verified?: boolean;
    bio?: string;
    city?: string;
    neighborhood?: string;
  };
  index: number;
}

const UserCard: React.FC<UserCardProps> = memo(({ user, index }) => {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<'admin' | 'moderator' | null>(null);
  
  // Return null if the user object is missing
  if (!user) return null;

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const { data } = await (supabase as any)
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .in('role', ['admin', 'moderator'])
          .maybeSingle();
        
        if (data?.role) {
          setUserRole(data.role as 'admin' | 'moderator');
        }
      } catch (error) {
        logger.error('Error fetching user role:', error);
      }
    };

    fetchUserRole();
  }, [user.id]);

  const handleClick = useCallback(() => {
    navigate(user.username ? `/u/${user.username}` : `/user/${user.id}`);
  }, [navigate, user.username, user.id]);

  // Extract only first name
  const firstName = user.name.split(' ')[0];

  // Format location
  const location = [user.neighborhood, cityToDisplay(user.city)].filter(Boolean).join(', ');

  return (
    <div 
      className="flex flex-col items-center animate-fade-in card-hover cursor-pointer active:scale-95 transition-transform p-2"
      onClick={handleClick}
    >
      <div className="w-14 h-14 rounded-full overflow-hidden mb-2 ring-2 ring-border/50">
        <img 
          src={user.avatar} 
          alt={user.username ? `@${user.username}` : user.name} 
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name);
          }}
        />
      </div>
      <div className="text-center w-full max-w-[100px]">
        <div className="flex items-center justify-center gap-1 flex-wrap">
          <h3 className="text-xs font-semibold truncate max-w-full">
            {firstName}
          </h3>
          {user.is_verified && <VerifiedBadge size={12} />}
          {userRole && (
            <RoleBadge role={userRole} size="sm" showIcon={true} showLabel={false} />
          )}
        </div>
        {user.username && (
          <p className="text-[10px] text-muted-foreground truncate max-w-full">@{user.username}</p>
        )}
        {location && (
          <p className="text-[10px] text-muted-foreground/70 truncate max-w-full mt-0.5">
            {location}
          </p>
        )}
      </div>
    </div>
  );
});

UserCard.displayName = 'UserCard';

export default UserCard;
