import React, { memo, useCallback } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Gamepad2, Users, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGamePlayers } from '@/hooks/useGamePlayers';
import gameCardBackground from '@/assets/game-card-background.png';

export interface Game {
  id: number;
  name: string;
  category: string;
  image: string;
  players: string;
  url?: string;
}

interface GameCardProps {
  game: Game;
  index: number;
}

const GameCard: React.FC<GameCardProps> = memo(({
  game,
  index
}) => {
  const navigate = useNavigate();
  const { data: playersCount, isLoading } = useGamePlayers();
  
  const handleClick = useCallback(() => {
    if (game.url) {
      if (game.url.startsWith('/')) {
        navigate(game.url);
      } else {
        window.open(game.url, '_blank');
      }
    }
  }, [game.url, navigate]);

  return (
    <Card 
      className="overflow-hidden transition-all duration-200 animate-fade-in hover:shadow-xl border-2 hover:border-primary/50 cursor-pointer group"
      onClick={handleClick}
    >
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={gameCardBackground}
            alt="Jogue e Ganhe - Divulga Piedade"
            className="w-full h-full object-cover group-hover:scale-105 transform transition-transform duration-300"
          />
        </div>
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Floating game icon */}
        <div className="absolute top-4 right-4 p-3 bg-primary-foreground/10 backdrop-blur-md rounded-full border border-primary-foreground/20 group-hover:scale-110 transition-transform">
          <Gamepad2 size={28} className="text-primary-foreground drop-shadow-lg" />
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary" className="text-xs font-semibold bg-primary-foreground/20 backdrop-blur-sm border-primary-foreground/30 text-primary-foreground">
              {game.category}
            </Badge>
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary-foreground/20 backdrop-blur-sm rounded-full border border-primary-foreground/30">
              <Users size={16} className="text-primary-foreground" />
              <span className="text-sm font-bold text-primary-foreground">
                {isLoading ? '...' : playersCount}
              </span>
              <span className="text-xs font-medium text-primary-foreground/90">
                jogadores
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <CardContent className="p-4 bg-gradient-to-b from-muted/30 to-background">
        <Button className="w-full font-semibold group-hover:shadow-lg transition-all active:scale-95" onClick={handleClick}>
          <Play size={18} className="mr-2" />
          Jogar Agora
        </Button>
      </CardContent>
    </Card>
  );
});

GameCard.displayName = 'GameCard';

export default GameCard;