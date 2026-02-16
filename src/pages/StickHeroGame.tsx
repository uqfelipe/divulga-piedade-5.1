import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Heart, Volume2, VolumeX, Sun, Moon, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { useGameScore } from '@/hooks/useGameScore';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useGameSounds } from '@/hooks/useGameSounds';
import { useGameTheme } from '@/hooks/useGameTheme';
import { useGameVibration } from '@/hooks/useGameVibration';
import { useGameRanking } from '@/hooks/useGameRanking';
import { useProfileData, Profile } from '@/hooks/profile/useProfileData';
import { toast } from 'sonner';
import { logger } from '@/utils/logger';
import gameBackground from '@/assets/game-background.jpg';
import gameNightBackground from '@/assets/game-night-background.png';
import woodLogPlatform from '@/assets/wood-log-platform.png';
interface GameAdvertisement {
  id: number;
  title: string;
  media_url: string;
  redirect_url: string;
  active: boolean;
  weight: number;
  media_type: string;
}
const StickHeroGame = () => {
  const GROUND_H = 70;
  const PLATFORM_H = 180;
  const CHAR_SIZE = 40;
  const BRIDGE_THICK = 6;
  const EXTEND_PER_FRAME = 3.5;
  const ROTATE_SPEED = 6;
  const WALK_SPEED = 2.6;
  const FALL_SPEED = 8;
  
  // Tipos e pontuações das pilastras
  const PLATFORM_TYPES = {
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
  
  type PlatformType = keyof typeof PLATFORM_TYPES;

  const [gameState, setGameState] = useState<'ready' | 'extending' | 'rotating' | 'walking' | 'failed'>('ready');
  const [score, setScore] = useState(0);
  const [bridgeLength, setBridgeLength] = useState(0);
  const [bridgeAngle, setBridgeAngle] = useState(0);
  const [platforms, setPlatforms] = useState<Array<{
    x: number;
    width: number;
    type: PlatformType;
  }>>([]);
  const [characterX, setCharacterX] = useState(0);
  const [characterY, setCharacterY] = useState(0);
  const [showInstructions, setShowInstructions] = useState(true);
  const [showGameOver, setShowGameOver] = useState(false);
  const [legCycle, setLegCycle] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameAd, setGameAd] = useState<GameAdvertisement | null>(null);
  const [adImageLoaded, setAdImageLoaded] = useState(false);
  const [lives, setLives] = useState(3);
  const [showTopThree, setShowTopThree] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [explodingEmojis, setExplodingEmojis] = useState<Set<number>>(new Set());
  const [collectedEmojis, setCollectedEmojis] = useState<Set<number>>(new Set());
  const [emojiParticles, setEmojiParticles] = useState<Array<{id: number, platformIdx: number, x: number, y: number}>>([]);
  const [showPointsMessage, setShowPointsMessage] = useState(false);
  const [pointsMessage, setPointsMessage] = useState('');
  const [showVolumeControls, setShowVolumeControls] = useState(false);
  const extendRAFRef = useRef<number | null>(null);
  const animRAFRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const {
    user
  } = useAuth();

  const { profile, refetch: refetchProfile } = useProfileData();

  const {
    saveScore
  } = useGameScore();
  const {
    playFallSound,
    playSuccessSound,
    playExtendSound,
    playBGM,
    stopBGM,
    playCollectSound,
    isMuted,
    toggleMute,
    bgmVolume,
    sfxVolume,
    setBGMVolume,
    setSFXVolume
  } = useGameSounds();
  const {
    theme,
    toggleTheme,
    colors
  } = useGameTheme();
  const {
    vibrateFall,
    vibrateSuccess
  } = useGameVibration();
  const { data: ranking = [] } = useGameRanking();
  const topThree = ranking.slice(0, 3);

  // Verificar se o perfil tem todos os campos obrigatórios preenchidos
  const checkProfileCompletion = (profile: Profile | null): boolean => {
    if (!profile) return false;
    
    // Campos obrigatórios para jogar (mesmos da página CompleteProfile)
    const hasWhatsApp = profile.whatsapp && profile.whatsapp.trim() !== '';
    const hasCity = profile.city && profile.city.trim() !== '';
    const hasChavePix = profile.chave_pix && profile.chave_pix.trim() !== '';
    
    return hasWhatsApp && hasCity && hasChavePix;
  };

  // Redirecionar para login se não estiver autenticado
  useEffect(() => {
    if (!user) {
      navigate('/login', {
        state: {
          from: '/game/stick-hero'
        }
      });
    }
  }, [user, navigate]);

  // Verificar se perfil está completo e redirecionar se necessário
  useEffect(() => {
    if (user && profile) {
      const isComplete = checkProfileCompletion(profile);
      setIsProfileComplete(isComplete);
      
      // Redireciona para a página de completar perfil se não estiver completo
      if (!isComplete) {
        navigate('/complete-profile');
      }
    }
  }, [user, profile, navigate]);

  // Buscar maior pontuação do usuário
  useEffect(() => {
    const fetchHighScore = async () => {
      if (!user) return;
      const {
        data,
        error
      } = await supabase.from('game_scores').select('coins').eq('user_id', user.id).maybeSingle();
      if (data && !error) {
        setHighScore(data.coins);
      }
    };
    fetchHighScore();
  }, [user]);
  const randomBetween = (a: number, b: number) => Math.random() * (b - a) + a;
  
  const calculateLegRotation = (isLeft: boolean) => {
    const angle = Math.sin(legCycle * Math.PI / 180) * 25;
    return isLeft ? angle - 12 : -angle + 12;
  };
  
  const getRandomPlatformType = (): PlatformType => {
    const random = Math.random();
    
    // 1% chance de coração (recupera vida)
    if (random < 0.01) {
      return 'HEART';
    }
    
    // 94% das plataformas são do tipo padrão (sem emoji)
    if (random < 0.95) {
      return 'DEFAULT';
    }
    
    // 5% são tipos especiais com emoji (pontos)
    const types: PlatformType[] = ['CORN', 'WATERMELON', 'DRINK', 'TUBE', 'PILL', 'CHOCOLATE', 'LOLLIPOP', 'CANDY', 'MUSHROOM'];
    const weights = [0.30, 0.25, 0.20, 0.12, 0.07, 0.03, 0.02, 0.007, 0.003];
    const specialRandom = Math.random();
    let sum = 0;
    
    for (let i = 0; i < types.length; i++) {
      sum += weights[i];
      if (specialRandom < sum) return types[i];
    }
    
    return 'CORN';
  };
  const resetInitialPlatforms = () => {
    const initialPlatforms = [{
      x: 40,
      width: 60,
      type: 'DEFAULT' as PlatformType // Primeira plataforma sempre sem emoji
    }, {
      x: 220,
      width: 50,
      type: getRandomPlatformType()
    }, {
      x: 380,
      width: 55,
      type: getRandomPlatformType()
    }];
    setPlatforms(initialPlatforms);
    const startX = initialPlatforms[0].x + initialPlatforms[0].width - 12;
    setCharacterX(startX);
    setCharacterY(GROUND_H + PLATFORM_H);
  };

  const startExtend = () => {
    if (gameState !== 'ready') return;
    
    // Verificar se perfil está completo antes de começar
    if (!isProfileComplete) {
      navigate('/complete-profile');
      return;
    }
    
    setShowInstructions(false);
    setGameState('extending');
    playExtendSound();
    playBGM(); // Iniciar música de fundo
    
    // Throttled animation - limita a 60fps máximo para economizar CPU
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
  };
  
  const stopExtend = () => {
    if (gameState !== 'extending') return;
    if (extendRAFRef.current) cancelAnimationFrame(extendRAFRef.current);
    extendRAFRef.current = null;
    setGameState('rotating');
    rotateBridge();
  };
  
  const rotateBridge = () => {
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
  };
  const walkOverBridge = () => {
    const base = platforms[0];
    const bridgeEnd = base.x + base.width + bridgeLength;
    const step = () => {
      setCharacterX(prev => {
        const newX = prev + WALK_SPEED;
        
        if (newX >= bridgeEnd) {
          const next = platforms[1];
          const nextStart = next.x;
          const nextEnd = next.x + next.width;
          if (bridgeEnd >= nextStart && bridgeEnd <= nextEnd) {
            playSuccessSound();
            vibrateSuccess();
            setTimeout(() => {
              onSuccess(bridgeEnd, next.type);
              // Atualizar high score se necessário
              if (score > highScore) {
                setHighScore(score);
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
    };
    animRAFRef.current = requestAnimationFrame(step);
  };
  const fetchGameAdvertisement = async () => {
    try {
      const {
        data,
        error
      } = await (supabase.from('game_advertisements' as any) as any).select('*').eq('active', true).order('weight', {
        ascending: false
      }).limit(5);
      
      logger.log('Anúncios encontrados:', data);
      
      if (error) {
        logger.error('Erro ao buscar anúncios:', error);
        throw error;
      }
      
      if (data && data.length > 0) {
        const adsData = data as GameAdvertisement[];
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

        // Incrementar visualizações
        setTimeout(async () => {
          try {
            await supabase.rpc('increment_ad_views', {
              ad_id: selectedAd.id
            });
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
  };
  const fallAnimation = () => {
    const step = () => {
      setCharacterY(prev => {
        const newY = prev - FALL_SPEED;
        if (newY < -100) {
          // Decrementar vida
          setLives(prevLives => {
            const newLives = prevLives - 1;
            if (newLives <= 0) {
              // Game Over - sem vidas restantes
              setShowGameOver(true);
              stopBGM(); // Parar música de fundo
              fetchGameAdvertisement();
              // Salvar pontuação se usuário estiver logado
              if (user && score > 0) {
                saveScore.mutate(score);
              }
            } else {
              // Ainda tem vidas - resetar posição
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
  };
  const onSuccess = (bridgeEndPos: number, platformType: PlatformType) => {
    // Adicionar pontos baseado no tipo da pilastra
    const points = PLATFORM_TYPES[platformType].points;
    setScore(prev => prev + points);
    
    // Se for coração, recupera uma vida
    if (platformType === 'HEART') {
      setLives(prev => Math.min(prev + 1, 3)); // Máximo de 3 vidas
    }
    
    // Vibração no dispositivo
    if (navigator.vibrate) {
      navigator.vibrate([50, 30, 50]); // Padrão de vibração
    }
    
    // Apenas criar efeitos visuais se não for plataforma padrão
    if (platformType !== 'DEFAULT') {
      // Criar partículas ao redor do emoji
      const particleCount = 8;
      const newParticles = Array.from({ length: particleCount }, (_, i) => ({
        id: Date.now() + i,
        platformIdx: 1,
        x: Math.cos((i / particleCount) * Math.PI * 2) * 30,
        y: Math.sin((i / particleCount) * Math.PI * 2) * 30
      }));
      setEmojiParticles(newParticles);
      
      // Remover partículas após animação
      setTimeout(() => {
        setEmojiParticles([]);
      }, 600);
      
      // Explodir emoji da plataforma alcançada (índice 1)
      setExplodingEmojis(prev => new Set(prev).add(1));
      setTimeout(() => {
        setCollectedEmojis(prev => new Set(prev).add(1));
        playCollectSound(); // Tocar som de coleta
        setExplodingEmojis(prev => {
          const newSet = new Set(prev);
          newSet.delete(1);
          return newSet;
        });
      }, 400);
      
      
      // Mostrar mensagem de pontos na tela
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
    // Não mostrar mensagem para plataforma padrão (+1 ponto)
    
    const shift = platforms[1].x - platforms[0].x;
    setPlatforms(prev => {
      const shifted = prev.map((p, i) => ({
        ...p,
        x: p.x - shift,
        // A plataforma que vai se tornar a primeira (índice 1 antes do slice) deve ser DEFAULT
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
      
      return shifted.slice(1).concat([newPlatform]);
    });

    setCharacterX(prev => prev - shift);
    setBridgeLength(0);
    setBridgeAngle(0);
    setLegCycle(0);
    setGameState('ready');
  };
  const handleAdClick = async () => {
    if (gameAd) {
      setTimeout(async () => {
        try {
          await supabase.rpc('increment_ad_clicks', {
            ad_id: gameAd.id
          });
        } catch (err) {
          logger.error('Erro ao registrar clique:', err);
        }
      }, 0);
      if (gameAd.redirect_url) {
        window.open(gameAd.redirect_url, '_blank');
      }
    }
  };
  const restartGame = () => {
    stopBGM(); // Parar música de fundo antes de reiniciar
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
  };
  useEffect(() => {
    resetInitialPlatforms();
    return () => {
      if (extendRAFRef.current) cancelAnimationFrame(extendRAFRef.current);
      if (animRAFRef.current) cancelAnimationFrame(animRAFRef.current);
      stopBGM(); // Parar música ao sair do jogo
    };
  }, []);
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowVolumeControls(false); // Fechar controles de volume ao interagir com o jogo
    startExtend();
  };
  const handleMouseUp = (e: React.MouseEvent) => {
    e.preventDefault();
    stopExtend();
  };
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setShowVolumeControls(false); // Fechar controles de volume ao interagir com o jogo
    startExtend();
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    stopExtend();
  };
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && gameState === 'ready') startExtend();
      if (e.code === 'KeyR') restartGame();
      if (e.code === 'Escape') setShowVolumeControls(false); // Fechar controles com ESC
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && gameState === 'extending') stopExtend();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);
  const getUIMessage = () => {
    const msgs = {
      ready: 'Pressione e segure para construir a ponte',
      extending: 'Solte para derrubar a ponte',
      rotating: 'Ponte girando...',
      walking: 'Atravessando...',
      failed: 'Falhou!'
    };
    return msgs[gameState] || '';
  };
  return <div ref={canvasRef} className="relative w-screen h-screen overflow-hidden select-none touch-none transition-all duration-500" style={{
    backgroundImage: `url(${theme === 'night' ? gameNightBackground : gameBackground})`,
    backgroundSize: '100% 100%',
    backgroundPosition: 'center',
    userSelect: 'none',
    WebkitUserSelect: 'none'
  }} onMouseDown={handleMouseDown} onMouseUp={handleMouseUp} onMouseLeave={() => gameState === 'extending' && stopExtend()} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      {/* Decorações de fundo */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Sol ou Lua */}
        <div className={`absolute top-12 right-12 transition-all duration-500 ${theme === 'day' ? 'opacity-100' : 'opacity-0'}`}>
          <div className="relative w-20 h-20">
            {/* Sol */}
            <div className="absolute inset-0 bg-yellow-400 rounded-full shadow-[0_0_40px_rgba(255,215,0,0.6)]" />
            <div className="absolute inset-2 bg-yellow-300 rounded-full" />
          </div>
        </div>
        
        <div className={`absolute top-12 right-12 transition-all duration-500 ${theme === 'night' ? 'opacity-100' : 'opacity-0'}`}>
          {/* Lua */}
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 bg-yellow-100 rounded-full shadow-[0_0_30px_rgba(240,230,140,0.4)]" />
            <div className="absolute top-3 left-3 w-3 h-3 bg-yellow-50 rounded-full opacity-50" />
            <div className="absolute top-8 left-6 w-2 h-2 bg-yellow-50 rounded-full opacity-40" />
          </div>
        </div>

        {/* Estrelas (apenas noite) */}
        {theme === 'night' && <>
            <div className="absolute top-20 left-[15%] w-1 h-1 bg-white rounded-full animate-pulse" style={{
          animationDuration: '2s'
        }} />
            <div className="absolute top-32 left-[25%] w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{
          animationDuration: '3s'
        }} />
            <div className="absolute top-16 left-[40%] w-1 h-1 bg-white rounded-full animate-pulse" style={{
          animationDuration: '2.5s'
        }} />
            <div className="absolute top-28 left-[55%] w-1 h-1 bg-white rounded-full animate-pulse" style={{
          animationDuration: '1.8s'
        }} />
            <div className="absolute top-24 left-[70%] w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{
          animationDuration: '2.2s'
        }} />
            <div className="absolute top-36 left-[80%] w-1 h-1 bg-white rounded-full animate-pulse" style={{
          animationDuration: '3.2s'
        }} />
            <div className="absolute top-40 left-[35%] w-1 h-1 bg-white rounded-full animate-pulse" style={{
          animationDuration: '2.8s'
        }} />
            <div className="absolute top-44 left-[62%] w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{
          animationDuration: '2.4s'
        }} />
          </>}

        {/* Nuvens (apenas dia) */}
        {theme === 'day' && <>
            <div className="absolute top-16 left-[10%] opacity-70 animate-[cloudFloat_60s_linear_infinite]">
              <div className="relative">
                <div className="w-16 h-8 bg-white rounded-full" />
                <div className="absolute top-2 left-4 w-12 h-6 bg-white rounded-full" />
                <div className="absolute top-1 left-8 w-10 h-7 bg-white rounded-full" />
              </div>
            </div>
            <div className="absolute top-28 left-[50%] opacity-60 animate-[cloudFloat_80s_linear_infinite]">
              <div className="relative">
                <div className="w-20 h-10 bg-white rounded-full" />
                <div className="absolute top-3 left-5 w-14 h-7 bg-white rounded-full" />
                <div className="absolute top-2 left-10 w-12 h-8 bg-white rounded-full" />
              </div>
            </div>
          </>}
      </div>

      {/* Back button */}
      <button onClick={e => {
      e.stopPropagation();
      navigate('/');
    }} onMouseDown={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()} onTouchEnd={e => {
      e.preventDefault();
      e.stopPropagation();
      navigate('/');
    }} className="absolute top-16 left-4 sm:left-6 z-20 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-95 touch-none" aria-label="Voltar">
        <ArrowLeft size={20} className="sm:w-6 sm:h-6 transition-transform duration-300" style={{
        color: '#111'
      }} />
      </button>


      {/* Mute / Volume button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowVolumeControls((prev) => !prev);
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
        onTouchStart={(e) => {
          // Igual aos botões de voltar/tema: apenas evita propagar para o jogo
          e.stopPropagation();
        }}
        onTouchEnd={(e) => {
          // No mobile o clique principal acontece aqui
          e.preventDefault();
          e.stopPropagation();
          setShowVolumeControls((prev) => !prev);
        }}
        className="absolute top-[62px] left-16 sm:left-20 z-30 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-95 pointer-events-auto"
        aria-label={isMuted ? 'Ativar som' : 'Controles de volume'}
      >
        {isMuted ? (
          <VolumeX
            size={20}
            className="sm:w-6 sm:h-6 transition-all duration-300"
            style={{ color: '#111' }}
          />
        ) : (
          <Volume2
            size={20}
            className="sm:w-6 sm:h-6 transition-all duration-300"
            style={{ color: '#111' }}
          />
        )}
      </button>

      {/* Volume Controls Panel */}
      {showVolumeControls && (
        <div 
          className="absolute top-[110px] left-16 sm:left-20 z-30 bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-2.5 w-[180px] pointer-events-auto animate-fade-in"
          onClick={(e) => {
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          onMouseUp={(e) => {
            e.stopPropagation();
          }}
          onTouchStart={(e) => {
            e.stopPropagation();
          }}
          onTouchMove={(e) => {
            e.stopPropagation();
          }}
          onTouchEnd={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="space-y-2">
            {/* Mute All Toggle */}
            <div className="flex items-center justify-between pb-1.5 border-b border-gray-200">
              <span className="text-xs font-semibold text-gray-800">Som</span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleMute();
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onTouchStart={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleMute();
                }}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
              >
                {isMuted ? (
                  <VolumeX size={14} className="text-red-500" />
                ) : (
                  <Volume2 size={14} className="text-green-500" />
                )}
              </button>
            </div>

            {/* BGM Volume Slider */}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-medium text-gray-700">
                  🎵 Música
                </label>
                <span className="text-[9px] text-gray-500">
                  {Math.round(bgmVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={bgmVolume * 100}
                onChange={(e) => {
                  e.stopPropagation();
                  setBGMVolume(Number(e.target.value) / 100);
                }}
                onInput={(e) => {
                  e.stopPropagation();
                  setBGMVolume(Number((e.target as HTMLInputElement).value) / 100);
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                }}
                onPointerMove={(e) => {
                  e.stopPropagation();
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                }}
                onTouchStart={(e) => {
                  e.stopPropagation();
                }}
                onTouchMove={(e) => {
                  e.stopPropagation();
                }}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                }}
                className="w-full h-1.5 bg-gray-200 rounded appearance-none cursor-pointer accent-purple-500"
                style={{
                  background: `linear-gradient(to right, #8B5CF6 0%, #8B5CF6 ${bgmVolume * 100}%, #E5E7EB ${bgmVolume * 100}%, #E5E7EB 100%)`
                }}
              />
            </div>

            {/* SFX Volume Slider */}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-medium text-gray-700">
                  🔊 Efeitos
                </label>
                <span className="text-[9px] text-gray-500">
                  {Math.round(sfxVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={sfxVolume * 100}
                onChange={(e) => {
                  e.stopPropagation();
                  setSFXVolume(Number(e.target.value) / 100);
                }}
                onInput={(e) => {
                  e.stopPropagation();
                  setSFXVolume(Number((e.target as HTMLInputElement).value) / 100);
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                }}
                onPointerMove={(e) => {
                  e.stopPropagation();
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                }}
                onTouchStart={(e) => {
                  e.stopPropagation();
                }}
                onTouchMove={(e) => {
                  e.stopPropagation();
                }}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                }}
                className="w-full h-1.5 bg-gray-200 rounded appearance-none cursor-pointer accent-pink-500"
                style={{
                  background: `linear-gradient(to right, #EC4899 0%, #EC4899 ${sfxVolume * 100}%, #E5E7EB ${sfxVolume * 100}%, #E5E7EB 100%)`
                }}
              />
            </div>

            {/* Close Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowVolumeControls(false);
              }}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowVolumeControls(false);
              }}
              className="w-full py-1 px-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded text-[10px] font-medium hover:opacity-90 transition-opacity mt-1"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* Theme toggle button */}
      <button onClick={e => {
      e.preventDefault();
      e.stopPropagation();
      toggleTheme();
    }} onMouseDown={e => {
      e.preventDefault();
      e.stopPropagation();
    }} onMouseUp={e => {
      e.preventDefault();
      e.stopPropagation();
    }} onTouchStart={e => {
      e.preventDefault();
      e.stopPropagation();
    }} onTouchEnd={e => {
      e.preventDefault();
      e.stopPropagation();
      toggleTheme();
    }} className="absolute top-[62px] left-28 sm:left-32 z-30 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-95 pointer-events-auto" aria-label={theme === 'day' ? 'Modo noturno' : 'Modo diurno'}>
        {theme === 'day' ? <Moon size={20} className="sm:w-6 sm:h-6 transition-all duration-300 hover:rotate-12" style={{
        color: '#111'
      }} /> : <Sun size={20} className="sm:w-6 sm:h-6 transition-all duration-300 hover:rotate-90" style={{
        color: '#111'
      }} />}
      </button>

      {/* Restart button */}
      <button onClick={e => {
      e.preventDefault();
      e.stopPropagation();
      restartGame();
    }} onMouseDown={e => {
      e.preventDefault();
      e.stopPropagation();
    }} onMouseUp={e => {
      e.preventDefault();
      e.stopPropagation();
    }} onTouchStart={e => {
      e.preventDefault();
      e.stopPropagation();
    }} onTouchEnd={e => {
      e.preventDefault();
      e.stopPropagation();
      restartGame();
    }} className="absolute top-[62px] left-40 sm:left-44 z-30 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-95 pointer-events-auto" aria-label="Reiniciar jogo">
        <RotateCcw size={20} className="sm:w-6 sm:h-6 transition-all duration-300 hover:rotate-180" style={{
        color: '#111'
      }} />
      </button>

      {/* Score and Lives */}
      <div className="absolute top-16 right-4 sm:right-6 z-20 text-right">
        <div className="text-4xl sm:text-5xl font-bold" style={{
        color: theme === 'night' ? '#fff' : '#111'
      }}>
          {score}
        </div>
        <div className="text-xs sm:text-sm font-semibold mt-1 flex items-center justify-end gap-1" style={{
        color: theme === 'night' ? '#e0e0e0' : '#666'
      }}>
          <Trophy size={12} className="sm:w-3.5 sm:h-3.5" />
          Recorde: {highScore}
        </div>
        <div className="flex items-center justify-end gap-1 mt-2">
          {Array.from({
          length: 3
        }).map((_, i) => <Heart key={i} size={20} className={`transition-all ${i < lives ? 'fill-red-500 text-red-500' : 'fill-gray-300 text-gray-300'}`} />)}
        </div>
        
        {/* Top 3 Ranking - Collapsible */}
        <div className="mt-3 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg overflow-hidden">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowTopThree(!showTopThree);
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onMouseUp={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowTopThree(!showTopThree);
            }}
            className="w-full flex items-center justify-between gap-2 p-3 active:bg-white/50 hover:bg-white/50 transition-all duration-300 cursor-pointer touch-manipulation"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <div className="flex items-center gap-2">
              <Trophy size={14} className="text-yellow-500" />
              <span className="font-bold text-xs" style={{ color: '#111' }}>Top 3</span>
            </div>
            {showTopThree ? (
              <ChevronUp size={14} style={{ color: '#111' }} />
            ) : (
              <ChevronDown size={14} style={{ color: '#111' }} />
            )}
          </button>
          
          {showTopThree && (
            <div className="px-3 pb-3 space-y-2 animate-fade-in">
              {topThree.length === 0 ? (
                <div className="text-xs text-gray-500 text-center py-2">
                  Sem ranking
                </div>
              ) : (
                <>
                  {topThree.map((player, index) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    return (
                      <div key={player.user_id} className="flex items-center gap-2 transition-all duration-300 hover:bg-gray-100 rounded p-2">
                        <span className="text-base">{medals[index]}</span>
                        <img 
                          src={player.player_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(player.player_name)}&background=random`}
                          alt={player.player_name}
                          className="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                        />
                        <div className="flex-1 min-w-0 text-left">
                          <div className="text-xs font-semibold truncate" style={{ color: '#111' }}>
                            {player.player_name}
                          </div>
                          <div className="text-xs font-bold text-yellow-600">
                            {player.coins} 💰
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  
                  {/* Botão Ver Ranking Completo */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate('/game/ranking');
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onMouseUp={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onTouchEnd={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      navigate('/game/ranking');
                    }}
                    className="w-full mt-2 py-2 px-4 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all duration-300 hover:scale-105 active:scale-95 shadow-md touch-manipulation"
                    style={{ WebkitTapHighlightColor: 'transparent' }}
                  >
                    <Trophy size={14} />
                    Ver Ranking Completo
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      {showInstructions && <div className="absolute left-1/2 top-[30%] -translate-x-1/2 font-semibold bg-white/80 px-3 sm:px-4 py-2 rounded-lg z-10 text-sm sm:text-base max-w-[90%] text-center" style={{
      color: '#111'
    }}>
          Pressione e segure para esticar a ponte
        </div>}

      {/* Points Message */}
      {showPointsMessage && <div className="absolute left-1/2 top-[30%] -translate-x-1/2 font-semibold bg-black/70 px-3 sm:px-4 py-2 rounded-lg z-10 text-sm sm:text-base max-w-[90%] text-center animate-fade-in text-white">
          {pointsMessage}
        </div>}

      {/* Platforms */}
      <div className="absolute inset-0 pointer-events-none transition-all duration-500">
        {platforms.map((p, idx) => (
          <div key={idx} className="absolute rounded-t-md z-[5] transition-all duration-300 flex items-center justify-center" style={{
            left: `${p.x}px`,
            bottom: `${GROUND_H}px`,
            width: `${p.width}px`,
            height: `${PLATFORM_H}px`,
            backgroundImage: `url(${woodLogPlatform})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: `0 8px 25px rgba(0,0,0,0.3), 0 4px 15px ${PLATFORM_TYPES[p.type].color}60, inset 0 -2px 10px rgba(0,0,0,0.2)`,
          }}>
            {!collectedEmojis.has(idx) && p.type !== 'DEFAULT' && (
              <>
                <span 
                  className={explodingEmojis.has(idx) ? 'animate-ping' : ''}
                  style={{ 
                    position: 'absolute',
                    bottom: `${PLATFORM_H}px`,
                    fontSize: '22px',
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
                    opacity: explodingEmojis.has(idx) ? 0 : 1,
                    transform: explodingEmojis.has(idx) ? 'scale(6) rotate(360deg)' : 'scale(1)',
                    transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                  }}
                >
                  {PLATFORM_TYPES[p.type].emoji}
                </span>
                
                {/* Partículas */}
                {emojiParticles.filter(particle => particle.platformIdx === idx).map(particle => (
                  <div
                    key={particle.id}
                    style={{
                      position: 'absolute',
                      bottom: `${PLATFORM_H}px`,
                      left: '50%',
                      transform: `translate(-50%, 0)`,
                      pointerEvents: 'none',
                      zIndex: 20
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        fontSize: '12px',
                        transform: `translate(${particle.x}px, ${particle.y}px)`,
                        animation: 'particleFade 0.6s ease-out forwards',
                        opacity: 1
                      }}
                    >
                      ✨
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        ))}
      </div>

      {/* Bridge */}
      {(bridgeLength > 0 || bridgeAngle > 0) && <div className="absolute z-[7]" style={{
      left: `${platforms[0]?.x + platforms[0]?.width}px`,
      bottom: `${GROUND_H + PLATFORM_H}px`,
      width: `${BRIDGE_THICK}px`,
      height: `${bridgeLength}px`,
      background: theme === 'night' ? '#BD845B' : '#4D1E09',
      transformOrigin: 'bottom left',
      transform: `rotate(${bridgeAngle}deg)`,
      boxShadow: '0 2px 0 rgba(0,0,0,0.15)'
    }} />}


      {/* Character */}
      <div className="absolute z-[15] pointer-events-none" style={{
      left: `${characterX - CHAR_SIZE / 2}px`,
      bottom: `${characterY}px`,
      width: `${CHAR_SIZE}px`,
      height: `${CHAR_SIZE}px`
    }}>
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-3 h-3 bg-[#111] rounded-full" />
        <div className="absolute left-1/2 -translate-x-1/2 top-3 w-1 h-[18px] bg-[#111]" />
        <div className="absolute left-1/2 -translate-x-1/2 top-[18px] w-[18px] h-[3px] bg-[#111]" />
        <div className="absolute left-1/2 -translate-x-1/2 top-[30px] w-[3px] h-3 bg-[#111]" style={{
        transform: `translateX(-50%) rotate(${calculateLegRotation(true)}deg)`,
        transformOrigin: 'top'
      }} />
        <div className="absolute left-1/2 -translate-x-1/2 top-[30px] w-[3px] h-3 bg-[#111]" style={{
        transform: `translateX(-50%) rotate(${calculateLegRotation(false)}deg)`,
        transformOrigin: 'top'
      }} />
      </div>

      {/* Game Over */}
      {showGameOver && (
        <div 
          className="absolute inset-0 flex items-start justify-center z-40 p-4 animate-fade-in overflow-y-auto pt-8" 
          style={{
            background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.15) 0%, rgba(0, 0, 0, 0.85) 100%)',
            backdropFilter: 'blur(12px)'
          }}
          onMouseDown={e => e.stopPropagation()} 
          onTouchStart={e => e.stopPropagation()} 
          onTouchEnd={e => e.stopPropagation()}
        >
          <div 
            className="relative max-w-sm w-full text-center animate-scale-in mb-8"
            style={{
              background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(31, 41, 55, 0.98) 100%)',
              backdropFilter: 'blur(20px)',
              borderRadius: '20px',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              boxShadow: '0 0 60px rgba(139, 92, 246, 0.4), 0 20px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
              padding: '1.5rem'
            }}
          >
            {/* Animated glow effect */}
            <div 
              className="absolute inset-0 rounded-[20px] opacity-50 animate-pulse"
              style={{
                background: 'radial-gradient(circle at 50% 0%, rgba(139, 92, 246, 0.3), transparent 70%)',
                pointerEvents: 'none'
              }}
            />
            
            {/* Content */}
            <div className="relative z-10 space-y-4">
              {/* Title with icon and gradient */}
              <div>
                <div className="inline-flex items-center justify-center w-6 h-6 rounded-full mb-1"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                    boxShadow: '0 0 15px rgba(139, 92, 246, 0.6)',
                  }}
                >
                  <Trophy className="w-3 h-3 text-white" />
                </div>
                <h2 
                  className="text-sm font-black tracking-tight mb-1"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 50%, #F59E0B 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    textShadow: '0 0 15px rgba(139, 92, 246, 0.5)'
                  }}
                >
                  GAME OVER
                </h2>
                <div className="h-0.5 w-12 mx-auto rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, transparent, #8B5CF6, transparent)'
                  }}
                />
              </div>

              {/* Score display */}
              <div className="relative py-4">
                <div 
                  className="absolute inset-0 rounded-xl opacity-20"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                    filter: 'blur(15px)'
                  }}
                />
                <div className="relative">
                  <p className="text-xs font-semibold text-purple-300 mb-1 uppercase tracking-widest">
                    Pontuação Final
                  </p>
                  <div 
                    className="text-xl font-black mb-1"
                    style={{
                      background: 'linear-gradient(135deg, #A78BFA 0%, #F472B6 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      filter: 'drop-shadow(0 0 10px rgba(167, 139, 250, 0.8))'
                    }}
                  >
                    {score}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs text-purple-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                    <span>PONTOS</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                  </div>
                </div>
              </div>
              
              {/* Anúncio do jogo */}
              {gameAd && (
                <div className="mb-4">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                    <p className="text-[10px] font-semibold text-purple-300 uppercase tracking-wider">
                      Publicidade
                    </p>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                  </div>
                  {gameAd.media_type === 'image' ? (
                    <div 
                      onClick={handleAdClick}
                      className="cursor-pointer overflow-hidden rounded-lg group relative"
                      style={{
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        boxShadow: '0 8px 32px rgba(139, 92, 246, 0.2)'
                      }}
                    >
                      <div 
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.3))',
                          backdropFilter: 'blur(2px)'
                        }}
                      />
                      <img 
                        src={gameAd.media_url} 
                        alt={gameAd.title}
                        className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-105"
                        onLoad={() => setAdImageLoaded(true)}
                      />
                    </div>
                  ) : (
                    <div 
                      onClick={handleAdClick}
                      className="cursor-pointer overflow-hidden rounded-lg group relative"
                      style={{
                        border: '1px solid rgba(139, 92, 246, 0.3)',
                        boxShadow: '0 8px 32px rgba(139, 92, 246, 0.2)'
                      }}
                    >
                      <div 
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                        style={{
                          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.3))',
                          backdropFilter: 'blur(2px)'
                        }}
                      />
                      <video 
                        src={gameAd.media_url} 
                        autoPlay 
                        loop 
                        muted 
                        playsInline
                        className="w-full h-auto"
                      />
                    </div>
                  )}
                  <p className="text-[10px] text-purple-200 mt-1.5 font-medium">{gameAd.title}</p>
                </div>
              )}
              
              {/* Restart button */}
              <button 
                onClick={e => {
                  e.stopPropagation();
                  restartGame();
                }}
                onMouseDown={e => e.stopPropagation()}
                onTouchStart={e => e.stopPropagation()}
                className="relative w-full py-2.5 px-4 rounded-lg font-bold text-white text-sm overflow-hidden group transition-all duration-300 hover:scale-105"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
                  boxShadow: '0 8px 24px rgba(139, 92, 246, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                }}
              >
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: 'linear-gradient(135deg, #A78BFA 0%, #F472B6 100%)'
                  }}
                />
                <div className="relative flex items-center justify-center gap-1.5">
                  <RotateCcw className="w-4 h-4" />
                  <span>JOGAR NOVAMENTE</span>
                </div>
                
                {/* Shine effect */}
                <div 
                  className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)'
                  }}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ground */}
      <div className="absolute left-0 right-0 bottom-0 z-[2] transition-all duration-500" style={{
      height: `${GROUND_H}px`,
      background: 'transparent'
    }}>
      </div>

      {/* UI Bar */}
      <div className="absolute left-0 right-0 bottom-0 h-12 sm:h-14 flex items-center justify-center z-30">
        <div className="text-white text-xs sm:text-sm font-semibold bg-black/35 px-3 sm:px-4 py-2 rounded-md max-w-[90%] text-center">
          {getUIMessage()}
        </div>
      </div>
      
      {/* CSS Animations */}
      <style>{`
        @keyframes coinFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        
        @keyframes coinGlow {
          0%, 100% { 
            filter: brightness(1);
            transform: scale(1) translateY(0);
          }
          50% { 
            filter: brightness(1.3);
            transform: scale(1.1) translateY(-8px);
          }
        }
        
        @keyframes coinCollect {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-40px) scale(1.5);
          }
        }
        
        @keyframes particleFloat {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(var(--particle-vx), var(--particle-vy)) scale(0);
          }
        }
        
        @keyframes cloudFloat {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(100vw);
          }
        }
      `}</style>
    </div>;
};
export default StickHeroGame;