import gameCardBanner from './game-card-optimized.webp';
import { Game } from '@/types/game';

// Only the games array is still used in the app
export const games: Game[] = [
  {
    id: 1,
    name: "Stick Hero",
    category: "Casual",
    image: gameCardBanner,
    players: "1 jogador",
    url: "/game/stick-hero"
  }
];
