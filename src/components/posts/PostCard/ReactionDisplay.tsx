
import React from 'react';
import { ReactionType } from '@/hooks/reactions/types';
import { Flag } from 'lucide-react';

interface ReactionDisplayProps {
  reactions: ReactionType[];
  reactionCounts: {[key: string]: number};
  totalReactions: number;
  reportCount: number;
}

export const ReactionDisplay: React.FC<ReactionDisplayProps> = ({
  reactions,
  reactionCounts,
  totalReactions,
  reportCount
}) => {
  return (
    <div className="flex justify-between items-center text-sm py-1 text-muted-foreground">
      <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide pb-1 max-w-[60%]">
        {reactions
          .filter(reaction => reactionCounts[reaction.label] > 0)
          .map((reaction, idx) => (
            <div key={idx} className="flex items-center mr-2" title={`${reaction.label}: ${reactionCounts[reaction.label]}`}>
              <div className={`rounded-full p-1 h-5 w-5 flex items-center justify-center ${reaction.color}`}>
                <span className="text-xs">{reaction.emoji}</span>
              </div>
              <span className="ml-1 text-xs">{reactionCounts[reaction.label]}</span>
            </div>
          ))}
        
        {totalReactions === 0 && (
          <span className="text-xs">Seja o primeiro a reagir</span>
        )}
      </div>
      
      <div className="flex items-center gap-3">
        {reportCount > 0 && (
          <div className="flex items-center gap-1 text-red-500" title={`${reportCount} denúncia${reportCount > 1 ? 's' : ''}`}>
            <Flag className="h-3 w-3" />
            <span className="text-xs">{reportCount}</span>
          </div>
        )}
        <span className="text-xs">Total: {totalReactions}</span>
      </div>
    </div>
  );
};
