
import React from 'react';
import { Button } from '@/components/ui/button';

interface PostFilterBarProps {
  onFilterLatest: () => void;
  onFilterOldest: () => void;
  onFilterByReactions: () => void;
}

const PostFilterBar: React.FC<PostFilterBarProps> = ({ 
  onFilterLatest, 
  onFilterOldest,
  onFilterByReactions
}) => {
  return (
    <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
      <Button 
        variant="outline" 
        size="sm" 
        onClick={onFilterLatest}
        className="flex items-center gap-1 rounded-full"
      >
        Mais recentes
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={onFilterOldest}
        className="rounded-full"
      >
        Mais antigos
      </Button>
      <Button 
        variant="outline" 
        size="sm"
        onClick={onFilterByReactions}
        className="rounded-full"
      >
        Mais Reação
      </Button>
    </div>
  );
};

export default PostFilterBar;
