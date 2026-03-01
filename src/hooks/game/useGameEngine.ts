import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useGameScore } from '@/hooks/useGameScore';
import { useGameSounds } from '@/hooks/useGameSounds';
import { useGameVibration } from '@/hooks/useGameVibration';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

const GROUND_H = 70;
const PLATFORM_H = 180;
const CHAR_SIZE = 40;
const BRIDGE_THICK = 6;
const EXTEND_PER_FRAME = 3.5;
const ROTATE_SPEED = 6;
const WALK_SPEED = 2.6;
const FALL_SPEED = 8;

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

export interface Platform {
  x: number;
  width: number;
  type: PlatformType;
}

export interface GameAdvertisement {
  id: number;
  title: string;
  media_url: string;
  redirect_url: string;
  active: boolean;
  weight: number;
  media_type: string;
}

export const GAME_CONSTANTS = { GROUND_H, PLATFORM_H, CHAR_SIZE, BRIDGE_THICK };

function randomBetween(a: number, b: number) {
  return Math.random() * (b - a) + a;
}

function getRandomPlatformType(): PlatformType {
  const random = Math.random();
  if (random < 0.01) return 'HEART';
  if (random < 0.95) return 'DEFAULT';
  const types: PlatformType[] = ['CORN', 'WATERMELON', 'DRINK', 'TUBE', 'PILL', 'CHOCOLATE', 'LOLLIPOP', 'CANDY', 'MUSHROOM'];
  const weights = [0.30, 0.25, 0.20, 0.12, 0.07, 0.03, 0.02, 0.007, 0.003];
  const specialRandom = Math.random();
  let sum = 0;
  for (let i = 0; i < types.length; i++) {
    sum += weights[i];
    if (specialRandom < sum) return types[i];
  }
  return 'CORN';
}

export function useGameEngine() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { saveScore } = useGameScore();
  const sounds = useGameSounds();
  const { vibrateFall, vibrateSuccess } = useGameVibration();

  const [gameState, setGameState] = useState<'ready' | 'extending' | 'rotating' | 'walking' | 'failed'>('ready');
  const [score, setScore] = useState(0);
  const [bridgeLength, setBridgeLength] = useState(0);
  const [bridgeAngle, setBridgeAngle] = useState(0);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [characterX, setCharacterX] = useState(0);
  const [characterY, setCharacterY] = useState(0);
  const [legCycle, setLegCycle] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [showInstructions, setShowInstructions] = useState(true);
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameAd, setGameAd] = useState<GameAdvertisement | null>(null);
  const [adImageLoaded, setAdImageLoaded] = useState(false);
  const [explodingEmojis, setExplodingEmojis] = useState<Set<number>>(new Set());
  const [collectedEmojis, setCollectedEmojis] = useState<Set<number>>(new Set());
  const [emojiParticles, setEmojiParticles] = useState<Array<{id: number, platformIdx: number, x: number, y: number}>>([]);
  const [showPointsMessage, setShowPointsMessage] = useState(false);
  const [pointsMessage, setPointsMessage] = useState('');

  const extendRAFRef = useRef<number | null>(null);
  const animRAFRef = useRef<number | null>(null);
  // Store mutable refs for values used inside RAF callbacks
  const bridgeLengthRef = useRef(0);
  const platformsRef = useRef<Platform[]>([]);
  const gameStateRef = useRef(gameState);

  // Keep refs in sync
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { platformsRef.current = platforms; }, [platforms]);
  useEffect(() => { bridgeLengthRef.current = bridgeLength; }, [bridgeLength]);

  const resetInitialPlatforms = useCallback(() => {
    const initial: Platform[] = [
      { x: 40, width: 60, type: 'DEFAULT' },
      { x: 220, width: 50, type: getRandomPlatformType() },
      { x: 380, width: 55, type: getRandomPlatformType() },
    ];
    setPlatforms(initial);
    setCharacterX(initial[0].x + initial[0].width - 12);
    setCharacterY(GROUND_H + PLATFORM_H);
  }, []);

  const fetchGameAdvertisement = useCallback(async () => {
    try {
      const { data, error } = await (supabase.from('game_advertisements' as any) as any).select('*').eq('active', true).order('weight', { ascending: false }).limit(5);
      if (error) throw error;
      if (data && data.length > 0) {
        const adsData = data as GameAdvertisement[];
        const totalWeight = adsData.reduce((sum: number, ad: GameAdvertisement) => sum + ad.weight, 0);
        let random = Math.random() * totalWeight;
        let selectedAd = adsData[0];
        for (const ad of adsData) {
          random -= ad.weight;
          if (random <= 0) { selectedAd = ad; break; }
        }
        setGameAd(selectedAd);
        setTimeout(async () => {
          try { await supabase.rpc('increment_ad_views', { ad_id: selectedAd.id }); } catch (err) { logger.error('Erro views:', err); }
        }, 1000);
      }
    } catch (err) { logger.error('Erro ad:', err); }
  }, []);

  const handleAdClick = useCallback(async () => {
    if (!gameAd) return;
    try { await supabase.rpc('increment_ad_clicks', { ad_id: gameAd.id }); } catch (err) { logger.error('Erro click:', err); }
    if (gameAd.redirect_url) window.open(gameAd.redirect_url, '_blank');
  }, [gameAd]);

  const onSuccess = useCallback((bridgeEndPos: number, platformType: PlatformType) => {
    const points = PLATFORM_TYPES[platformType].points;
    setScore(prev => prev + points);

    if (platformType === 'HEART') setLives(prev => Math.min(prev + 1, 3));
    if (navigator.vibrate) navigator.vibrate([50, 30, 50]);

    if (platformType !== 'DEFAULT') {
      const particleCount = 8;
      const newParticles = Array.from({ length: particleCount }, (_, i) => ({
        id: Date.now() + i,
        platformIdx: 1,
        x: Math.cos((i / particleCount) * Math.PI * 2) * 30,
        y: Math.sin((i / particleCount) * Math.PI * 2) * 30
      }));
      setEmojiParticles(newParticles);
      setTimeout(() => setEmojiParticles([]), 600);

      setExplodingEmojis(prev => new Set(prev).add(1));
      setTimeout(() => {
        setCollectedEmojis(prev => new Set(prev).add(1));
        sounds.playCollectSound();
        setExplodingEmojis(prev => { const s = new Set(prev); s.delete(1); return s; });
      }, 400);

      const message = platformType === 'HEART'
        ? `❤️ Vida recuperada! +1 vida`
        : `${PLATFORM_TYPES[platformType].emoji} Coletou ${PLATFORM_TYPES[platformType].name}! +${points} pontos`;
      setPointsMessage(message);
      setShowPointsMessage(true);
      setTimeout(() => setShowPointsMessage(false), 2000);
    }

    const currentPlatforms = platformsRef.current;
    const shift = currentPlatforms[1].x - currentPlatforms[0].x;
    setPlatforms(prev => {
      const shifted = prev.map((p, i) => ({ ...p, x: p.x - shift, type: i === 1 ? 'DEFAULT' as PlatformType : p.type }));
      const last = shifted[shifted.length - 1];
      const gap = randomBetween(80, 240);
      const newW = randomBetween(15, 70);
      return shifted.slice(1).concat([{ x: last.x + last.width + gap, width: newW, type: getRandomPlatformType() }]);
    });

    setCharacterX(prev => prev - shift);
    setBridgeLength(0);
    setBridgeAngle(0);
    setLegCycle(0);
    setGameState('ready');
  }, [sounds]);

  const fallAnimation = useCallback(() => {
    const step = () => {
      setCharacterY(prev => {
        const newY = prev - FALL_SPEED;
        if (newY < -100) {
          setLives(prevLives => {
            const newLives = prevLives - 1;
            if (newLives <= 0) {
              setShowGameOver(true);
              sounds.stopBGM();
              fetchGameAdvertisement();
              if (user && score > 0) saveScore.mutate(score);
            } else {
              setTimeout(() => {
                resetInitialPlatforms();
                setBridgeLength(0);
                setBridgeAngle(0);
                setLegCycle(0);
                setGameState('ready');
              }, 500);
            }
            return newLives;
          });
          return newY;
        }
        animRAFRef.current = requestAnimationFrame(step);
        return newY;
      });
    };
    animRAFRef.current = requestAnimationFrame(step);
  }, [sounds, fetchGameAdvertisement, user, score, saveScore, resetInitialPlatforms]);

  const walkOverBridge = useCallback(() => {
    const currentPlatforms = platformsRef.current;
    const base = currentPlatforms[0];
    const currentBridgeLength = bridgeLengthRef.current;
    const bridgeEnd = base.x + base.width + currentBridgeLength;

    const step = () => {
      setCharacterX(prev => {
        const newX = prev + WALK_SPEED;
        if (newX >= bridgeEnd) {
          const next = currentPlatforms[1];
          if (bridgeEnd >= next.x && bridgeEnd <= next.x + next.width) {
            sounds.playSuccessSound();
            vibrateSuccess();
            setTimeout(() => onSuccess(bridgeEnd, next.type), 300);
          } else {
            setGameState('failed');
            sounds.playFallSound();
            vibrateFall();
            fallAnimation();
          }
          return newX;
        }
        setLegCycle(prev => prev + 12);
        animRAFRef.current = requestAnimationFrame(step);
        return newX;
      });
    };
    animRAFRef.current = requestAnimationFrame(step);
  }, [sounds, vibrateSuccess, vibrateFall, onSuccess, fallAnimation]);

  const rotateBridge = useCallback(() => {
    const FRAME_INTERVAL = 1000 / 60;
    let lastFrameTime = 0;
    const step = (timestamp: number) => {
      if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
        lastFrameTime = timestamp;
        setBridgeAngle(prev => {
          const newAngle = prev + ROTATE_SPEED;
          if (newAngle >= 90) {
            setGameState('walking');
            walkOverBridge();
            return 90;
          }
          animRAFRef.current = requestAnimationFrame(step);
          return newAngle;
        });
      } else {
        animRAFRef.current = requestAnimationFrame(step);
      }
    };
    animRAFRef.current = requestAnimationFrame(step);
  }, [walkOverBridge]);

  const startExtend = useCallback(() => {
    if (gameStateRef.current !== 'ready') return;
    setShowInstructions(false);
    setGameState('extending');
    sounds.playExtendSound();
    sounds.playBGM();

    const FRAME_INTERVAL = 1000 / 60;
    let lastFrameTime = 0;
    const extendFrame = (timestamp: number) => {
      if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
        lastFrameTime = timestamp;
        setBridgeLength(prev => prev + EXTEND_PER_FRAME);
      }
      extendRAFRef.current = requestAnimationFrame(extendFrame);
    };
    extendRAFRef.current = requestAnimationFrame(extendFrame);
  }, [sounds]);

  const stopExtend = useCallback(() => {
    if (gameStateRef.current !== 'extending') return;
    if (extendRAFRef.current) cancelAnimationFrame(extendRAFRef.current);
    extendRAFRef.current = null;
    setGameState('rotating');
    rotateBridge();
  }, [rotateBridge]);

  const restartGame = useCallback(() => {
    sounds.stopBGM();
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
  }, [sounds, resetInitialPlatforms]);

  // Fetch high score
  useEffect(() => {
    const fetchHighScore = async () => {
      if (!user) return;
      const { data, error } = await supabase.from('game_scores').select('coins').eq('user_id', user.id).maybeSingle();
      if (data && !error) setHighScore(data.coins);
    };
    fetchHighScore();
  }, [user]);

  // Init platforms & cleanup
  useEffect(() => {
    resetInitialPlatforms();
    return () => {
      if (extendRAFRef.current) cancelAnimationFrame(extendRAFRef.current);
      if (animRAFRef.current) cancelAnimationFrame(animRAFRef.current);
      sounds.stopBGM();
    };
  }, []);

  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && gameStateRef.current === 'ready') startExtend();
      if (e.code === 'KeyR') restartGame();
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && gameStateRef.current === 'extending') stopExtend();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [startExtend, stopExtend, restartGame]);

  const calculateLegRotation = (isLeft: boolean) => {
    const angle = Math.sin(legCycle * Math.PI / 180) * 25;
    return isLeft ? angle - 12 : -angle + 12;
  };

  return {
    // State
    gameState, score, bridgeLength, bridgeAngle, platforms, characterX, characterY,
    legCycle, highScore, lives, showInstructions, showGameOver,
    gameAd, adImageLoaded, setAdImageLoaded,
    explodingEmojis, collectedEmojis, emojiParticles,
    showPointsMessage, pointsMessage,
    // Actions
    startExtend, stopExtend, restartGame, handleAdClick, calculateLegRotation,
    // Sounds (passthrough)
    sounds,
  };
}
