import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Heart, Volume2, VolumeX, Sun, Moon, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useGameTheme } from '@/hooks/useGameTheme';
import { useGameRanking } from '@/hooks/useGameRanking';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { isGameProfileComplete } from '@/utils/profileUtils';
import { useGameEngine, PLATFORM_TYPES, GAME_CONSTANTS } from '@/hooks/game/useGameEngine';
import gameBackground from '@/assets/game-background.jpg';
import gameNightBackground from '@/assets/game-night-background.png';
import woodLogPlatform from '@/assets/wood-log-platform.png';

const { GROUND_H, PLATFORM_H, CHAR_SIZE, BRIDGE_THICK } = GAME_CONSTANTS;

const StickHeroGame = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useProfileData();
  const { theme, toggleTheme } = useGameTheme();
  const { data: ranking = [] } = useGameRanking();
  const topThree = ranking.slice(0, 3);

  const engine = useGameEngine();
  const canvasRef = useRef<HTMLDivElement>(null);

  const [showTopThree, setShowTopThree] = useState(false);
  const [showVolumeControls, setShowVolumeControls] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);

  // Auth redirect
  useEffect(() => {
    if (!user) navigate('/login', { state: { from: '/game/stick-hero' } });
  }, [user, navigate]);

  // Profile completeness check
  useEffect(() => {
    if (user && profile) {
      const isComplete = isGameProfileComplete(profile);
      setIsProfileComplete(isComplete);
      if (!isComplete) navigate('/complete-profile');
    }
  }, [user, profile, navigate]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowVolumeControls(false);
    if (!isProfileComplete) { navigate('/complete-profile'); return; }
    engine.startExtend();
  };
  const handleMouseUp = (e: React.MouseEvent) => { e.preventDefault(); engine.stopExtend(); };
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setShowVolumeControls(false);
    if (!isProfileComplete) { navigate('/complete-profile'); return; }
    engine.startExtend();
  };
  const handleTouchEnd = (e: React.TouchEvent) => { e.preventDefault(); engine.stopExtend(); };

  // Stop event propagation helper
  const stopAll = (e: React.SyntheticEvent) => { e.preventDefault(); e.stopPropagation(); };

  return (
    <div
      ref={canvasRef}
      className="relative w-screen h-screen overflow-hidden select-none touch-none transition-all duration-500"
      style={{
        backgroundImage: `url(${theme === 'night' ? gameNightBackground : gameBackground})`,
        backgroundSize: '100% 100%',
        backgroundPosition: 'center',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => engine.gameState === 'extending' && engine.stopExtend()}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Sun */}
        <div className={`absolute top-12 right-12 transition-all duration-500 ${theme === 'day' ? 'opacity-100' : 'opacity-0'}`}>
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 bg-yellow-400 rounded-full shadow-[0_0_40px_rgba(255,215,0,0.6)]" />
            <div className="absolute inset-2 bg-yellow-300 rounded-full" />
          </div>
        </div>
        {/* Moon */}
        <div className={`absolute top-12 right-12 transition-all duration-500 ${theme === 'night' ? 'opacity-100' : 'opacity-0'}`}>
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 bg-yellow-100 rounded-full shadow-[0_0_30px_rgba(240,230,140,0.4)]" />
            <div className="absolute top-3 left-3 w-3 h-3 bg-yellow-50 rounded-full opacity-50" />
            <div className="absolute top-8 left-6 w-2 h-2 bg-yellow-50 rounded-full opacity-40" />
          </div>
        </div>
        {/* Stars */}
        {theme === 'night' && <>
          <div className="absolute top-20 left-[15%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDuration: '2s' }} />
          <div className="absolute top-32 left-[25%] w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDuration: '3s' }} />
          <div className="absolute top-16 left-[40%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDuration: '2.5s' }} />
          <div className="absolute top-28 left-[55%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDuration: '1.8s' }} />
          <div className="absolute top-24 left-[70%] w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDuration: '2.2s' }} />
          <div className="absolute top-36 left-[80%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDuration: '3.2s' }} />
          <div className="absolute top-40 left-[35%] w-1 h-1 bg-white rounded-full animate-pulse" style={{ animationDuration: '2.8s' }} />
          <div className="absolute top-44 left-[62%] w-1.5 h-1.5 bg-white rounded-full animate-pulse" style={{ animationDuration: '2.4s' }} />
        </>}
        {/* Clouds */}
        {theme === 'day' && <>
          <div className="absolute top-16 left-[10%] opacity-70 animate-[cloudFloat_60s_linear_infinite]">
            <div className="relative"><div className="w-16 h-8 bg-white rounded-full" /><div className="absolute top-2 left-4 w-12 h-6 bg-white rounded-full" /><div className="absolute top-1 left-8 w-10 h-7 bg-white rounded-full" /></div>
          </div>
          <div className="absolute top-28 left-[50%] opacity-60 animate-[cloudFloat_80s_linear_infinite]">
            <div className="relative"><div className="w-20 h-10 bg-white rounded-full" /><div className="absolute top-3 left-5 w-14 h-7 bg-white rounded-full" /><div className="absolute top-2 left-10 w-12 h-8 bg-white rounded-full" /></div>
          </div>
        </>}
      </div>

      {/* Top-left buttons */}
      <button onClick={e => { stopAll(e); navigate('/'); }} onMouseDown={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); navigate('/'); }} className="absolute top-16 left-4 sm:left-6 z-20 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 touch-none" aria-label="Voltar">
        <ArrowLeft size={20} className="sm:w-6 sm:h-6" style={{ color: '#111' }} />
      </button>

      <button onClick={e => { stopAll(e); setShowVolumeControls(prev => !prev); }} onMouseDown={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); setShowVolumeControls(prev => !prev); }} className="absolute top-[62px] left-16 sm:left-20 z-30 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 pointer-events-auto" aria-label="Volume">
        {engine.sounds.isMuted ? <VolumeX size={20} className="sm:w-6 sm:h-6" style={{ color: '#111' }} /> : <Volume2 size={20} className="sm:w-6 sm:h-6" style={{ color: '#111' }} />}
      </button>

      {/* Volume Controls Panel */}
      {showVolumeControls && (
        <div className="absolute top-[110px] left-16 sm:left-20 z-30 bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-2.5 w-[180px] pointer-events-auto animate-fade-in" onClick={stopAll} onMouseDown={stopAll} onMouseUp={stopAll} onTouchStart={stopAll} onTouchMove={stopAll} onTouchEnd={stopAll}>
          <div className="space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-gray-200">
              <span className="text-xs font-semibold text-gray-800">Som</span>
              <button onClick={e => { stopAll(e); engine.sounds.toggleMute(); }} onMouseDown={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); engine.sounds.toggleMute(); }} className="p-1 rounded hover:bg-gray-100 transition-colors">
                {engine.sounds.isMuted ? <VolumeX size={14} className="text-red-500" /> : <Volume2 size={14} className="text-green-500" />}
              </button>
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-medium text-gray-700">🎵 Música</label>
                <span className="text-[9px] text-gray-500">{Math.round(engine.sounds.bgmVolume * 100)}%</span>
              </div>
              <input type="range" min="0" max="100" value={engine.sounds.bgmVolume * 100} onChange={e => { e.stopPropagation(); engine.sounds.setBGMVolume(Number(e.target.value) / 100); }} onPointerDown={stopAll} onPointerMove={stopAll} onPointerUp={stopAll} onMouseDown={stopAll} onTouchStart={stopAll} onTouchMove={stopAll} onTouchEnd={stopAll} className="w-full h-1.5 bg-gray-200 rounded appearance-none cursor-pointer accent-purple-500" style={{ background: `linear-gradient(to right, #8B5CF6 0%, #8B5CF6 ${engine.sounds.bgmVolume * 100}%, #E5E7EB ${engine.sounds.bgmVolume * 100}%, #E5E7EB 100%)` }} />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-medium text-gray-700">🔊 Efeitos</label>
                <span className="text-[9px] text-gray-500">{Math.round(engine.sounds.sfxVolume * 100)}%</span>
              </div>
              <input type="range" min="0" max="100" value={engine.sounds.sfxVolume * 100} onChange={e => { e.stopPropagation(); engine.sounds.setSFXVolume(Number(e.target.value) / 100); }} onPointerDown={stopAll} onPointerMove={stopAll} onPointerUp={stopAll} onMouseDown={stopAll} onTouchStart={stopAll} onTouchMove={stopAll} onTouchEnd={stopAll} className="w-full h-1.5 bg-gray-200 rounded appearance-none cursor-pointer accent-pink-500" style={{ background: `linear-gradient(to right, #EC4899 0%, #EC4899 ${engine.sounds.sfxVolume * 100}%, #E5E7EB ${engine.sounds.sfxVolume * 100}%, #E5E7EB 100%)` }} />
            </div>
            <button onClick={e => { stopAll(e); setShowVolumeControls(false); }} onMouseDown={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); setShowVolumeControls(false); }} className="w-full py-1 px-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded text-[10px] font-medium hover:opacity-90 transition-opacity mt-1">Fechar</button>
          </div>
        </div>
      )}

      {/* Theme toggle */}
      <button onClick={e => { stopAll(e); toggleTheme(); }} onMouseDown={stopAll} onMouseUp={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); toggleTheme(); }} className="absolute top-[62px] left-28 sm:left-32 z-30 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 pointer-events-auto" aria-label="Tema">
        {theme === 'day' ? <Moon size={20} className="sm:w-6 sm:h-6" style={{ color: '#111' }} /> : <Sun size={20} className="sm:w-6 sm:h-6" style={{ color: '#111' }} />}
      </button>

      {/* Restart */}
      <button onClick={e => { stopAll(e); engine.restartGame(); }} onMouseDown={stopAll} onMouseUp={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); engine.restartGame(); }} className="absolute top-[62px] left-40 sm:left-44 z-30 p-2.5 sm:p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 pointer-events-auto" aria-label="Reiniciar">
        <RotateCcw size={20} className="sm:w-6 sm:h-6 hover:rotate-180 transition-all duration-300" style={{ color: '#111' }} />
      </button>

      {/* Score and Lives */}
      <div className="absolute top-16 right-4 sm:right-6 z-20 text-right">
        <div className="text-4xl sm:text-5xl font-bold" style={{ color: theme === 'night' ? '#fff' : '#111' }}>{engine.score}</div>
        <div className="text-xs sm:text-sm font-semibold mt-1 flex items-center justify-end gap-1" style={{ color: theme === 'night' ? '#e0e0e0' : '#666' }}>
          <Trophy size={12} className="sm:w-3.5 sm:h-3.5" />Recorde: {engine.highScore}
        </div>
        <div className="flex items-center justify-end gap-1 mt-2">
          {Array.from({ length: 3 }).map((_, i) => <Heart key={i} size={20} className={`transition-all ${i < engine.lives ? 'fill-red-500 text-red-500' : 'fill-gray-300 text-gray-300'}`} />)}
        </div>

        {/* Top 3 Ranking */}
        <div className="mt-3 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg overflow-hidden">
          <button onClick={e => { stopAll(e); setShowTopThree(!showTopThree); }} onMouseDown={stopAll} onMouseUp={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); setShowTopThree(!showTopThree); }} className="w-full flex items-center justify-between gap-2 p-3 active:bg-white/50 hover:bg-white/50 transition-all duration-300 cursor-pointer touch-manipulation" style={{ WebkitTapHighlightColor: 'transparent' }}>
            <div className="flex items-center gap-2"><Trophy size={14} className="text-yellow-500" /><span className="font-bold text-xs" style={{ color: '#111' }}>Top 3</span></div>
            {showTopThree ? <ChevronUp size={14} style={{ color: '#111' }} /> : <ChevronDown size={14} style={{ color: '#111' }} />}
          </button>
          {showTopThree && (
            <div className="px-3 pb-3 space-y-2 animate-fade-in">
              {topThree.length === 0 ? (
                <div className="text-xs text-gray-500 text-center py-2">Sem ranking</div>
              ) : (
                <>
                  {topThree.map((player, index) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    return (
                      <div key={player.user_id} className="flex items-center gap-2 transition-all duration-300 hover:bg-gray-100 rounded p-2">
                        <span className="text-base">{medals[index]}</span>
                        <img src={player.player_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(player.player_name)}&background=random`} alt={player.player_name} className="w-8 h-8 rounded-full object-cover border-2 border-gray-200" />
                        <div className="flex-1 min-w-0 text-left">
                          <div className="text-xs font-semibold truncate" style={{ color: '#111' }}>{player.player_name}</div>
                          <div className="text-xs font-bold text-yellow-600">{player.coins} 💰</div>
                        </div>
                      </div>
                    );
                  })}
                  <button onClick={e => { stopAll(e); navigate('/game/ranking'); }} onMouseDown={stopAll} onMouseUp={stopAll} onTouchStart={stopAll} onTouchEnd={e => { stopAll(e); navigate('/game/ranking'); }} className="w-full mt-2 py-2 px-4 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all duration-300 hover:scale-105 active:scale-95 shadow-md touch-manipulation" style={{ WebkitTapHighlightColor: 'transparent' }}>
                    <Trophy size={14} />Ver Ranking Completo
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      {engine.showInstructions && <div className="absolute left-1/2 top-[30%] -translate-x-1/2 font-semibold bg-white/80 px-3 sm:px-4 py-2 rounded-lg z-10 text-sm sm:text-base max-w-[90%] text-center" style={{ color: '#111' }}>Pressione e segure para esticar a ponte</div>}

      {/* Points Message */}
      {engine.showPointsMessage && <div className="absolute left-1/2 top-[30%] -translate-x-1/2 font-semibold bg-black/70 px-3 sm:px-4 py-2 rounded-lg z-10 text-sm sm:text-base max-w-[90%] text-center animate-fade-in text-white">{engine.pointsMessage}</div>}

      {/* Platforms */}
      <div className="absolute inset-0 pointer-events-none transition-all duration-500">
        {engine.platforms.map((p, idx) => (
          <div key={idx} className="absolute rounded-t-md z-[5] transition-all duration-300 flex items-center justify-center" style={{
            left: `${p.x}px`, bottom: `${GROUND_H}px`, width: `${p.width}px`, height: `${PLATFORM_H}px`,
            backgroundImage: `url(${woodLogPlatform})`, backgroundSize: 'cover', backgroundPosition: 'center',
            boxShadow: `0 8px 25px rgba(0,0,0,0.3), 0 4px 15px ${PLATFORM_TYPES[p.type].color}60, inset 0 -2px 10px rgba(0,0,0,0.2)`,
          }}>
            {!engine.collectedEmojis.has(idx) && p.type !== 'DEFAULT' && (
              <>
                <span className={engine.explodingEmojis.has(idx) ? 'animate-ping' : ''} style={{
                  position: 'absolute', bottom: `${PLATFORM_H}px`, fontSize: '22px',
                  filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
                  opacity: engine.explodingEmojis.has(idx) ? 0 : 1,
                  transform: engine.explodingEmojis.has(idx) ? 'scale(6) rotate(360deg)' : 'scale(1)',
                  transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}>{PLATFORM_TYPES[p.type].emoji}</span>
                {engine.emojiParticles.filter(particle => particle.platformIdx === idx).map(particle => (
                  <div key={particle.id} style={{ position: 'absolute', bottom: `${PLATFORM_H}px`, left: '50%', transform: 'translate(-50%, 0)', pointerEvents: 'none', zIndex: 20 }}>
                    <div style={{ position: 'absolute', fontSize: '12px', transform: `translate(${particle.x}px, ${particle.y}px)`, animation: 'particleFade 0.6s ease-out forwards', opacity: 1 }}>✨</div>
                  </div>
                ))}
              </>
            )}
          </div>
        ))}
      </div>

      {/* Bridge */}
      {(engine.bridgeLength > 0 || engine.bridgeAngle > 0) && <div className="absolute z-[7]" style={{
        left: `${engine.platforms[0]?.x + engine.platforms[0]?.width}px`, bottom: `${GROUND_H + PLATFORM_H}px`,
        width: `${BRIDGE_THICK}px`, height: `${engine.bridgeLength}px`,
        background: theme === 'night' ? '#BD845B' : '#4D1E09',
        transformOrigin: 'bottom left', transform: `rotate(${engine.bridgeAngle}deg)`,
        boxShadow: '0 2px 0 rgba(0,0,0,0.15)'
      }} />}

      {/* Character */}
      <div className="absolute z-[15] pointer-events-none" style={{ left: `${engine.characterX - CHAR_SIZE / 2}px`, bottom: `${engine.characterY}px`, width: `${CHAR_SIZE}px`, height: `${CHAR_SIZE}px` }}>
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-3 h-3 bg-[#111] rounded-full" />
        <div className="absolute left-1/2 -translate-x-1/2 top-3 w-1 h-[18px] bg-[#111]" />
        <div className="absolute left-1/2 -translate-x-1/2 top-[18px] w-[18px] h-[3px] bg-[#111]" />
        <div className="absolute left-1/2 -translate-x-1/2 top-[30px] w-[3px] h-3 bg-[#111]" style={{ transform: `translateX(-50%) rotate(${engine.calculateLegRotation(true)}deg)`, transformOrigin: 'top' }} />
        <div className="absolute left-1/2 -translate-x-1/2 top-[30px] w-[3px] h-3 bg-[#111]" style={{ transform: `translateX(-50%) rotate(${engine.calculateLegRotation(false)}deg)`, transformOrigin: 'top' }} />
      </div>

      {/* Game Over */}
      {engine.showGameOver && (
        <div className="absolute inset-0 flex items-start justify-center z-40 p-4 animate-fade-in overflow-y-auto pt-8" style={{ background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.15) 0%, rgba(0, 0, 0, 0.85) 100%)', backdropFilter: 'blur(12px)' }} onMouseDown={stopAll} onTouchStart={stopAll} onTouchEnd={stopAll}>
          <div className="relative max-w-sm w-full text-center animate-scale-in mb-8" style={{ background: 'linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(31, 41, 55, 0.98) 100%)', backdropFilter: 'blur(20px)', borderRadius: '20px', border: '1px solid rgba(139, 92, 246, 0.3)', boxShadow: '0 0 60px rgba(139, 92, 246, 0.4), 0 20px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)', padding: '1.5rem' }}>
            <div className="absolute inset-0 rounded-[20px] opacity-50 animate-pulse" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(139, 92, 246, 0.3), transparent 70%)', pointerEvents: 'none' }} />
            <div className="relative z-10 space-y-4">
              <div>
                <div className="inline-flex items-center justify-center w-6 h-6 rounded-full mb-1" style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)', boxShadow: '0 0 15px rgba(139, 92, 246, 0.6)' }}>
                  <Trophy className="w-3 h-3 text-white" />
                </div>
                <h2 className="text-sm font-black tracking-tight mb-1" style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 50%, #F59E0B 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>GAME OVER</h2>
                <div className="h-0.5 w-12 mx-auto rounded-full" style={{ background: 'linear-gradient(90deg, transparent, #8B5CF6, transparent)' }} />
              </div>

              <div className="relative py-4">
                <div className="absolute inset-0 rounded-xl opacity-20" style={{ background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', filter: 'blur(15px)' }} />
                <div className="relative">
                  <p className="text-xs font-semibold text-purple-300 mb-1 uppercase tracking-widest">Pontuação Final</p>
                  <div className="text-xl font-black mb-1" style={{ background: 'linear-gradient(135deg, #A78BFA 0%, #F472B6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', filter: 'drop-shadow(0 0 10px rgba(167, 139, 250, 0.8))' }}>{engine.score}</div>
                  <div className="flex items-center justify-center gap-2 text-xs text-purple-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" /><span>PONTOS</span><div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Game Ad */}
              {engine.gameAd && (
                <div className="mb-4">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                    <p className="text-[10px] font-semibold text-purple-300 uppercase tracking-wider">Publicidade</p>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                  </div>
                  {engine.gameAd.media_type === 'image' ? (
                    <div onClick={engine.handleAdClick} className="cursor-pointer overflow-hidden rounded-lg group relative" style={{ border: '1px solid rgba(139, 92, 246, 0.3)', boxShadow: '0 8px 32px rgba(139, 92, 246, 0.2)' }}>
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.3))' }} />
                      <img src={engine.gameAd.media_url} alt={engine.gameAd.title} className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-105" onLoad={() => engine.setAdImageLoaded(true)} />
                    </div>
                  ) : (
                    <div onClick={engine.handleAdClick} className="cursor-pointer overflow-hidden rounded-lg group relative" style={{ border: '1px solid rgba(139, 92, 246, 0.3)', boxShadow: '0 8px 32px rgba(139, 92, 246, 0.2)' }}>
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.3))' }} />
                      <video src={engine.gameAd.media_url} autoPlay loop muted playsInline className="w-full h-auto" />
                    </div>
                  )}
                  <p className="text-[10px] text-purple-200 mt-1.5 font-medium">{engine.gameAd.title}</p>
                </div>
              )}

              {/* Restart button */}
              <button onClick={e => { e.stopPropagation(); engine.restartGame(); }} onMouseDown={stopAll} onTouchStart={stopAll} className="relative w-full py-2.5 px-4 rounded-lg font-bold text-white text-sm overflow-hidden group transition-all duration-300 hover:scale-105" style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)', boxShadow: '0 8px 24px rgba(139, 92, 246, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)' }}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: 'linear-gradient(135deg, #A78BFA 0%, #F472B6 100%)' }} />
                <span className="relative z-10 flex items-center justify-center gap-2"><RotateCcw size={16} />Jogar Novamente</span>
              </button>

              {/* Full ranking button */}
              <button onClick={e => { e.stopPropagation(); navigate('/game/ranking'); }} onMouseDown={stopAll} onTouchStart={stopAll} className="w-full py-2 px-4 rounded-lg font-semibold text-xs transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#A78BFA', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                <Trophy size={14} />Ver Ranking Completo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StickHeroGame;
