
import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

interface SectionHeaderProps {
  title: string;
  delay?: string;
  className?: string;
  showViewAll?: boolean;
  viewAllText?: string;
  viewAllUrl?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ 
  title, 
  delay = '0s', 
  className,
  showViewAll = false,
  viewAllText = "Ver todos",
  viewAllUrl = "#" 
}) => {
  return (
    <div 
      className={cn("flex justify-between items-center mb-4 animate-fade-up", className)} 
      style={{ animationDelay: delay }}
    >
      <div className="flex items-center gap-2.5">
        <div className="h-5 w-1 bg-primary rounded-full" />
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      </div>
      {showViewAll && (
        <Link to={viewAllUrl} className="flex items-center text-primary text-sm font-semibold group" aria-label={`${viewAllText} - ${title}`}>
          {viewAllText} <ChevronRight className="w-4 h-4 ml-0.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
};

export default SectionHeader;
