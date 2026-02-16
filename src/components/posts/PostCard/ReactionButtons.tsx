import React from 'react';
import { Button } from '@/components/ui/button';
import { Flag } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ReactionType } from '@/hooks/reactions/types';

interface ReactionButtonsProps {
  reactions: ReactionType[];
  selectedReaction: ReactionType | null;
  onReaction: (reaction: ReactionType) => void;
  onReport: () => void;
  reactionCounts: {[key: string]: number};
}

export const ReactionButtons: React.FC<ReactionButtonsProps> = ({
  reactions,
  selectedReaction,
  onReaction,
  onReport,
  reactionCounts
}) => {
  return (
    <div className="border-t py-1 mt-1 flex gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="ghost" 
            className={`flex-1 rounded-md ${selectedReaction ? selectedReaction.color : ''}`}
          >
            {selectedReaction ? (
              <>
                <span className="mr-2 text-lg">{selectedReaction.emoji}</span>
                {selectedReaction.label}
              </>
            ) : (
              <>
                <span className="mr-2 text-lg">👍</span>
                Reagir
              </>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="flex p-1 gap-1 flex-wrap justify-center" sideOffset={5}>
          {reactions.map((reaction, i) => (
            <div key={i} className="flex flex-col items-center">
              <Button
                variant="ghost"
                size="icon"
                className={`h-9 w-9 rounded-full ${selectedReaction?.label === reaction.label ? reaction.color : ''}`}
                onClick={() => onReaction(reaction)}
                title={reaction.label}
              >
                <span className="text-lg">{reaction.emoji}</span>
              </Button>
              <span className="text-xs mt-1">{reactionCounts[reaction.label] || 0}</span>
            </div>
          ))}
        </PopoverContent>
      </Popover>
      
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            className="flex-none"
          >
            <Flag className="h-4 w-4 mr-2" />
            Denunciar
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-sm sm:max-w-md max-h-[80vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>Denunciar esta publicação?</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem certeza que deseja reportar esta publicação? Se esta publicação receber 30 denúncias ela será derrubada automaticamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={onReport}>Sim, denunciar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
