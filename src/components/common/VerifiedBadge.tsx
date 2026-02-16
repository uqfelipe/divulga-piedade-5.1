import React from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import verifiedBadge from '@/assets/verified-badge.png';

interface VerifiedBadgeProps {
  size?: number;
  className?: string;
  showTooltip?: boolean;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({ 
  size = 16, 
  className = "",
  showTooltip = true 
}) => {
  const badge = (
    <img 
      src={verifiedBadge}
      alt="Usuário Verificado"
      className={`flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-label="Usuário Verificado"
    />
  );

  if (!showTooltip) return badge;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">{badge}</span>
        </TooltipTrigger>
        <TooltipContent>
          <p>Usuário Verificado</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
