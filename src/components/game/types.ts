// Tipos e constantes do jogo Stick Hero

export interface GameAdvertisement {
  id: number;
  title: string;
  media_url: string;
  redirect_url: string;
  active: boolean;
  weight: number;
  media_type: string;
}

export const GAME_CONSTANTS = {
  GROUND_H: 70,
  PLATFORM_H: 180,
  CHAR_SIZE: 40,
  BRIDGE_THICK: 6,
  EXTEND_PER_FRAME: 3.5,
  ROTATE_SPEED: 6,
  WALK_SPEED: 2.6,
  FALL_SPEED: 8,
} as const;

export const PLATFORM_TYPES = {
  DEFAULT: { color: '#8B7355', points: 1, name: 'padrão', emoji: '' },
  HEART: { color: '#FF1744', points: 0, name: 'coração', emoji: '❤️' },
  MUSHROOM: { color: '#C2185B', points: 10, name: 'cogumelo', emoji: '🍄' },
  CANDY: { color: '#E91E63', points: 9, name: 'bala', emoji: '🍬' },
  LOLLIPOP: { color: '#F48FB1', points: 8, name: 'pirulito', emoji: '🍭' },
  CHOCOLATE: { color: '#795548', points: 7, name: 'chocolate', emoji: '🍫' },
  PILL: { color: '#FF5252', points: 6, name: 'pílula', emoji: '💊' },
  TUBE: { color: '#00BCD4', points: 5, name: 'tubo', emoji: '🧪' },
  DRINK: { color: '#FFA726', points: 4, name: 'bebida', emoji: '🍹' },
  WATERMELON: { color: '#4CAF50', points: 3, name: 'melancia', emoji: '🍉' },
  CORN: { color: '#FFD54F', points: 2, name: 'milho', emoji: '🌽' }
} as const;

export type PlatformType = keyof typeof PLATFORM_TYPES;

export type GameState = 'ready' | 'extending' | 'rotating' | 'walking' | 'failed';

export interface Platform {
  x: number;
  width: number;
  type: PlatformType;
}

export interface EmojiParticle {
  id: number;
  platformIdx: number;
  x: number;
  y: number;
}

export interface GameStateData {
  gameState: GameState;
  score: number;
  bridgeLength: number;
  bridgeAngle: number;
  platforms: Platform[];
  characterX: number;
  characterY: number;
  showInstructions: boolean;
  showGameOver: boolean;
  legCycle: number;
  highScore: number;
  lives: number;
  showTopThree: boolean;
  explodingEmojis: Set<number>;
  collectedEmojis: Set<number>;
  emojiParticles: EmojiParticle[];
  showPointsMessage: boolean;
  pointsMessage: string;
  showVolumeControls: boolean;
  gameAd: GameAdvertisement | null;
  adImageLoaded: boolean;
}
