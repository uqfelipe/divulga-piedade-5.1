import { useCallback, MutableRefObject } from 'react';
import { GameState, Platform, PlatformType, GAME_CONSTANTS } from '@/components/game/types';

interface UseGameAnimationProps {
  platforms: Platform[];
  bridgeLength: number;
  gameState: GameState;
  extendRAFRef: MutableRefObject<number | null>;
  animRAFRef: MutableRefObject<number | null>;
  setGameState: (state: GameState) => void;
  setBridgeLength: (fn: (prev: number) => number) => void;
  setBridgeAngle: (fn: (prev: number) => number) => void;
  setCharacterX: (fn: (prev: number) => number) => void;
  setCharacterY: (fn: (prev: number) => number) => void;
  legCycle: number;
  setLegCycle: (fn: (prev: number) => number) => void;
  setShowGameOver: (show: boolean) => void;
  setLives: (fn: (prev: number) => number) => void;
  setHighScore: (fn: (prev: number) => number) => void;
  score: number;
  highScore: number;
  lives: number;
  onSuccess: (bridgeEndPos: number, platformType: PlatformType, playCollectSound: () => void) => void;
  saveScore: (score: number) => void;
  fetchGameAdvertisement: () => void;
  playExtendSound: () => void;
  playBGM: () => void;
  playFallSound: () => void;
  playSuccessSound: () => void;
  playCollectSound: () => void;
  vibrateSuccess: () => void;
  vibrateFall: () => void;
}

export const useGameAnimation = ({
  platforms,
  bridgeLength,
  gameState,
  extendRAFRef,
  animRAFRef,
  setGameState,
  setBridgeLength,
  setBridgeAngle,
  setCharacterX,
  setCharacterY,
  legCycle,
  setLegCycle,
  setShowGameOver,
  setLives,
  setHighScore,
  score,
  highScore,
  onSuccess,
  saveScore,
  fetchGameAdvertisement,
  playExtendSound,
  playBGM,
  playFallSound,
  playSuccessSound,
  playCollectSound,
  vibrateSuccess,
  vibrateFall,
}: UseGameAnimationProps) => {

  const fallAnimation = useCallback(() => {
    const FRAME_INTERVAL = 1000 / 60;
    let lastFrameTime = 0;
    
    const step = (timestamp: number) => {
      if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
        lastFrameTime = timestamp;
        setCharacterY(prev => {
          const newY = prev - GAME_CONSTANTS.FALL_SPEED;
          if (newY < -100) {
            setLives(prevLives => {
              const newLives = prevLives - 1;
              if (newLives <= 0) {
                saveScore(score);
                setShowGameOver(true);
                fetchGameAdvertisement();
              }
              return newLives;
            });
            return newY;
          }
          animRAFRef.current = requestAnimationFrame(step);
          return newY;
        });
      } else {
        animRAFRef.current = requestAnimationFrame(step);
      }
    };
    animRAFRef.current = requestAnimationFrame(step);
  }, [score, saveScore, fetchGameAdvertisement, setCharacterY, setLives, setShowGameOver, animRAFRef]);

  const walkOverBridge = useCallback(() => {
    const base = platforms[0];
    const currentBridgeLength = bridgeLength;
    const bridgeEnd = base.x + base.width + currentBridgeLength;
    const FRAME_INTERVAL = 1000 / 60;
    let lastFrameTime = 0;
    
    const step = (timestamp: number) => {
      if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
        lastFrameTime = timestamp;
        setCharacterX(prev => {
          const newX = prev + GAME_CONSTANTS.WALK_SPEED;
          
          if (newX >= bridgeEnd) {
            const next = platforms[1];
            const nextStart = next.x;
            const nextEnd = next.x + next.width;
            if (bridgeEnd >= nextStart && bridgeEnd <= nextEnd) {
              playSuccessSound();
              vibrateSuccess();
              setTimeout(() => {
                onSuccess(bridgeEnd, next.type, playCollectSound);
                if (score > highScore) {
                  setHighScore(prev => score);
                }
              }, 300);
            } else {
              setGameState('failed');
              playFallSound();
              vibrateFall();
              fallAnimation();
            }
            return newX;
          }
          setLegCycle(prev => prev + 12);
          animRAFRef.current = requestAnimationFrame(step);
          return newX;
        });
      } else {
        animRAFRef.current = requestAnimationFrame(step);
      }
    };
    animRAFRef.current = requestAnimationFrame(step);
  }, [
    platforms, bridgeLength, score, highScore, 
    setCharacterX, setLegCycle, setGameState, setHighScore,
    onSuccess, fallAnimation, animRAFRef,
    playSuccessSound, playFallSound, playCollectSound,
    vibrateSuccess, vibrateFall
  ]);

  const rotateBridge = useCallback(() => {
    const FRAME_INTERVAL = 1000 / 60;
    let lastFrameTime = 0;
    
    const step = (timestamp: number) => {
      if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
        lastFrameTime = timestamp;
        setBridgeAngle(prev => {
          const newAngle = prev + GAME_CONSTANTS.ROTATE_SPEED;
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
  }, [setBridgeAngle, setGameState, walkOverBridge, animRAFRef]);

  const startExtend = useCallback(() => {
    if (gameState !== 'ready') return;
    
    setGameState('extending');
    playExtendSound();
    playBGM();
    
    const FRAME_INTERVAL = 1000 / 60;
    let lastFrameTime = 0;
    
    const extendFrame = (timestamp: number) => {
      if (timestamp - lastFrameTime >= FRAME_INTERVAL) {
        lastFrameTime = timestamp;
        setBridgeLength(prev => prev + GAME_CONSTANTS.EXTEND_PER_FRAME);
      }
      extendRAFRef.current = requestAnimationFrame(extendFrame);
    };
    extendRAFRef.current = requestAnimationFrame(extendFrame);
  }, [gameState, setGameState, setBridgeLength, playExtendSound, playBGM, extendRAFRef]);

  const stopExtend = useCallback(() => {
    if (gameState !== 'extending') return;
    if (extendRAFRef.current) cancelAnimationFrame(extendRAFRef.current);
    extendRAFRef.current = null;
    setGameState('rotating');
    rotateBridge();
  }, [gameState, setGameState, rotateBridge, extendRAFRef]);

  const calculateLegRotation = useCallback((isLeft: boolean) => {
    if (gameState !== 'walking') return 0;
    const amplitude = 25;
    const offset = isLeft ? 0 : Math.PI;
    return Math.sin((legCycle * Math.PI / 180) + offset) * amplitude;
  }, [gameState]);

  return {
    startExtend,
    stopExtend,
    calculateLegRotation,
  };
};
