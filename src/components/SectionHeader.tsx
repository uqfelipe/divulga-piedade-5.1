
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
      <h2 className="text-lg font-semibold">{title}</h2>
      {showViewAll && (
        <Link to={viewAllUrl} className="flex items-center text-primary text-sm font-semibold hover:underline" aria-label={`${viewAllText} - ${title}`}>
          {viewAllText} <ChevronRight className="w-4 h-4 ml-1" />
        </Link>
      )}
    </div>
  );
};

export default SectionHeader;
