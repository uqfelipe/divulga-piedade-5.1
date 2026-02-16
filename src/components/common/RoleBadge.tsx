import React from 'react';
import { Badge } from '@/components/ui/badge';
import adminBadge from '@/assets/admin-badge.png';
import moderatorBadge from '@/assets/moderator-badge.png';

interface RoleBadgeProps {
  role: 'admin' | 'moderator';
  size?: 'sm' | 'md';
  showIcon?: boolean;
  showLabel?: boolean;
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ 
  role, 
  size = 'sm',
  showIcon = true,
  showLabel = false
}) => {
  const isAdmin = role === 'admin';
  
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';
  const iconSize = size === 'sm' ? 12 : 14;
  
  return (
    <Badge 
      className={`${sizeClasses} bg-transparent border-0 p-0 hover:bg-transparent flex items-center gap-1.5`}
    >
      {showLabel && (
        <span className="text-xs font-medium text-foreground">
          Este usuário é {isAdmin ? 'um administrador' : 'um moderador'}
        </span>
      )}
      {showIcon && (
        <img 
          src={isAdmin ? adminBadge : moderatorBadge}
          alt={isAdmin ? 'Admin' : 'Moderador'}
          className="flex-shrink-0"
          style={{ width: size === 'sm' ? 16 : 20, height: size === 'sm' ? 16 : 20 }}
        />
      )}
    </Badge>
  );
};
