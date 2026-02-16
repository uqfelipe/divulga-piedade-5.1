import { useState, useRef, useCallback } from 'react';
import { 
  GameState, 
  Platform, 
  PlatformType, 
  EmojiParticle, 
  GameAdvertisement,
  GAME_CONSTANTS,
  PLATFORM_TYPES 
} from '@/components/game/types';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const getRandomPlatformType = (): PlatformType => {
  const rand = Math.random();
  if (rand < 0.02) return 'MUSHROOM';
  if (rand < 0.04) return 'CANDY';
  if (rand < 0.07) return 'LOLLIPOP';
  if (rand < 0.10) return 'CHOCOLATE';
  if (rand < 0.14) return 'PILL';
  if (rand < 0.18) return 'TUBE';
  if (rand < 0.22) return 'DRINK';
  if (rand < 0.28) return 'WATERMELON';
  if (rand < 0.35) return 'CORN';
  if (rand < 0.40) return 'HEART';
  return 'DEFAULT';
};

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>('ready');
  const [score, setScore] = useState(0);
  const [bridgeLength, setBridgeLength] = useState(0);
  const [bridgeAngle, setBridgeAngle] = useState(0);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [characterX, setCharacterX] = useState(0);
  const [characterY, setCharacterY] = useState(0);
  const [showInstructions, setShowInstructions] = useState(true);
  const [showGameOver, setShowGameOver] = useState(false);
  const [legCycle, setLegCycle] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [showTopThree, setShowTopThree] = useState(false);
  const [explodingEmojis, setExplodingEmojis] = useState<Set<number>>(new Set());
  const [collectedEmojis, setCollectedEmojis] = useState<Set<number>>(new Set());
  const [emojiParticles, setEmojiParticles] = useState<EmojiParticle[]>([]);
  const [showPointsMessage, setShowPointsMessage] = useState(false);
  const [pointsMessage, setPointsMessage] = useState('');
  const [showVolumeControls, setShowVolumeControls] = useState(false);
  const [gameAd, setGameAd] = useState<GameAdvertisement | null>(null);
  const [adImageLoaded, setAdImageLoaded] = useState(false);

  const extendRAFRef = useRef<number | null>(null);
  const animRAFRef = useRef<number | null>(null);

  const resetInitialPlatforms = useCallback(() => {
    const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 375;
    const startX = screenWidth * 0.1;
    const firstWidth = randomBetween(50, 80);
    const gap = randomBetween(80, 200);
    const secondWidth = randomBetween(30, 60);
    
    const initialPlatforms: Platform[] = [
      { x: startX, width: firstWidth, type: 'DEFAULT' as PlatformType },
      { x: startX + firstWidth + gap, width: secondWidth, type: getRandomPlatformType() }
    ];
    setPlatforms(initialPlatforms);
    setExplodingEmojis(new Set());
    setCollectedEmojis(new Set());
    setEmojiParticles([]);
    
    const startXPos = initialPlatforms[0].x + initialPlatforms[0].width - 12;
    setCharacterX(startXPos);
    setCharacterY(GAME_CONSTANTS.GROUND_H + GAME_CONSTANTS.PLATFORM_H);
  }, []);

  const restartGame = useCallback((stopBGM: () => void) => {
    stopBGM();
    setScore(0);
    setBridgeLength(0);
    setBridgeAngle(0);
    setLegCycle(0);
    setShowGameOver(false);
    setShowInstructions(true);
    setGameState('ready');
    setGameAd(null);
    setAdImageLoaded(false);
    setLives(3);
    setExplodingEmojis(new Set());
    setCollectedEmojis(new Set());
    setEmojiParticles([]);
    resetInitialPlatforms();
  }, [resetInitialPlatforms]);

  const fetchGameAdvertisement = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .select('*')
        .eq('active', true)
        .order('weight', { ascending: false })
        .limit(5);
      
      logger.log('Anúncios encontrados:', data);
      
      if (error) {
        logger.error('Erro ao buscar anúncios:', error);
        throw error;
      }
      
      if (data && data.length > 0) {
        const adsData = data as unknown as GameAdvertisement[];
        const totalWeight = adsData.reduce((sum, ad) => sum + ad.weight, 0);
        let random = Math.random() * totalWeight;
        let selectedAd = adsData[0];
        for (const ad of adsData) {
          random -= ad.weight;
          if (random <= 0) {
            selectedAd = ad;
            break;
          }
        }
        
        logger.log('Anúncio selecionado:', selectedAd);
        setGameAd(selectedAd);

        setTimeout(async () => {
          try {
            await supabase.rpc('increment_ad_views', { ad_id: selectedAd.id });
          } catch (err) {
            logger.error('Erro ao incrementar visualizações:', err);
          }
        }, 1000);
      } else {
        logger.warn('Nenhum anúncio ativo encontrado');
      }
    } catch (err) {
      logger.error('Erro ao buscar anúncio:', err);
    }
  }, []);

  const handleAdClick = useCallback(async () => {
    if (gameAd) {
      setTimeout(async () => {
        try {
          await supabase.rpc('increment_ad_clicks', { ad_id: gameAd.id });
        } catch (err) {
          logger.error('Erro ao registrar clique:', err);
        }
      }, 0);
      if (gameAd.redirect_url) {
        window.open(gameAd.redirect_url, '_blank');
      }
    }
  }, [gameAd]);

  const onSuccess = useCallback((
    bridgeEndPos: number, 
    platformType: PlatformType,
    playCollectSound: () => void
  ) => {
    const points = PLATFORM_TYPES[platformType].points;
    setScore(prev => prev + points);
    
    if (platformType === 'HEART') {
      setLives(prev => Math.min(prev + 1, 3));
    }
    
    if (navigator.vibrate) {
      navigator.vibrate([50, 30, 50]);
    }
    
    if (platformType !== 'DEFAULT') {
      const particleCount = 8;
      const newParticles = Array.from({ length: particleCount }, (_, i) => ({
        id: Date.now() + i,
        platformIdx: 1,
        x: Math.cos((i / particleCount) * Math.PI * 2) * 30,
        y: Math.sin((i / particleCount) * Math.PI * 2) * 30
      }));
      setEmojiParticles(newParticles);
      
      setTimeout(() => {
        setEmojiParticles([]);
      }, 600);
      
      setExplodingEmojis(prev => new Set(prev).add(1));
      setTimeout(() => {
        setCollectedEmojis(prev => new Set(prev).add(1));
        playCollectSound();
        setExplodingEmojis(prev => {
          const newSet = new Set(prev);
          newSet.delete(1);
          return newSet;
        });
      }, 400);
      
      let message;
      if (platformType === 'HEART') {
        message = `❤️ Vida recuperada! +1 vida`;
      } else {
        message = `${PLATFORM_TYPES[platformType].emoji} Coletou ${PLATFORM_TYPES[platformType].name}! +${points} pontos`;
      }
      setPointsMessage(message);
      setShowPointsMessage(true);
      setTimeout(() => {
        setShowPointsMessage(false);
      }, 2000);
    }
    
    setPlatforms(prev => {
      const shift = prev[1].x - prev[0].x;
      const shifted = prev.map((p, i) => ({
        ...p,
        x: p.x - shift,
        type: i === 1 ? 'DEFAULT' as PlatformType : p.type
      }));
      const last = shifted[shifted.length - 1];
      const gap = randomBetween(80, 240);
      const newW = randomBetween(15, 70);
      const newPlatform = {
        x: last.x + last.width + gap,
        width: newW,
        type: getRandomPlatformType()
      };
      
      setCharacterX(currX => currX - shift);
      return shifted.slice(1).concat([newPlatform]);
    });

    setBridgeLength(0);
    setBridgeAngle(0);
    setLegCycle(0);
    setGameState('ready');
  }, []);

  return {
    // State
    gameState,
    setGameState,
    score,
    setScore,
    bridgeLength,
    setBridgeLength,
    bridgeAngle,
    setBridgeAngle,
    platforms,
    setPlatforms,
    characterX,
    setCharacterX,
    characterY,
    setCharacterY,
    showInstructions,
    setShowInstructions,
    showGameOver,
    setShowGameOver,
    legCycle,
    setLegCycle,
    highScore,
    setHighScore,
    lives,
    setLives,
    showTopThree,
    setShowTopThree,
    explodingEmojis,
    collectedEmojis,
    emojiParticles,
    showPointsMessage,
    pointsMessage,
    showVolumeControls,
    setShowVolumeControls,
    gameAd,
    adImageLoaded,
    setAdImageLoaded,
    // Refs
    extendRAFRef,
    animRAFRef,
    // Actions
    resetInitialPlatforms,
    restartGame,
    fetchGameAdvertisement,
    handleAdClick,
    onSuccess,
  };
};
