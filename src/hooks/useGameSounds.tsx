import { useRef, useCallback, useEffect, useState } from 'react';
import { logger } from '@/utils/logger';
import bgmSound from '@/assets/bgm.mp3';
import coinCollectSound from '@/assets/coin4.ogg';

const MUTE_STORAGE_KEY = 'gameSound_muted';
const BGM_VOLUME_KEY = 'gameSound_bgmVolume';
const SFX_VOLUME_KEY = 'gameSound_sfxVolume';

export const useGameSounds = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const coinAudioRef = useRef<HTMLAudioElement | null>(null);
  const isInitializedRef = useRef(false);
  
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    const stored = localStorage.getItem(MUTE_STORAGE_KEY);
    return stored === 'true';
  });
  const [bgmVolume, setBgmVolume] = useState<number>(() => {
    const stored = localStorage.getItem(BGM_VOLUME_KEY);
    return stored ? parseFloat(stored) : 0.3;
  });
  const [sfxVolume, setSfxVolume] = useState<number>(() => {
    const stored = localStorage.getItem(SFX_VOLUME_KEY);
    return stored ? parseFloat(stored) : 0.5;
  });

  // Inicializar AudioContext APENAS UMA VEZ - sem dependências de volume
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

    bgmAudioRef.current = new Audio(bgmSound);
    bgmAudioRef.current.loop = true;

    coinAudioRef.current = new Audio(coinCollectSound);

    return () => {
      audioContextRef.current?.close();
      if (bgmAudioRef.current) {
        bgmAudioRef.current.pause();
        bgmAudioRef.current = null;
      }
      if (coinAudioRef.current) {
        coinAudioRef.current.pause();
        coinAudioRef.current = null;
      }
      isInitializedRef.current = false;
    };
  }, []); // Array vazio - inicializa apenas uma vez!

  // Atualizar volume do BGM quando mudar (sem recriar AudioContext)
  useEffect(() => {
    if (bgmAudioRef.current) {
      bgmAudioRef.current.volume = bgmVolume;
    }
  }, [bgmVolume]);

  // Atualizar volume dos efeitos sonoros quando mudar
  useEffect(() => {
    if (coinAudioRef.current) {
      coinAudioRef.current.volume = sfxVolume;
    }
  }, [sfxVolume]);

  // Controlar BGM baseado no estado mute
  useEffect(() => {
    if (bgmAudioRef.current) {
      if (isMuted) {
        bgmAudioRef.current.pause();
      } else {
        bgmAudioRef.current.play().catch(err => logger.log('BGM play error:', err));
      }
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newValue = !prev;
      localStorage.setItem(MUTE_STORAGE_KEY, String(newValue));
      return newValue;
    });
  }, []);

  const setBGMVolume = useCallback((volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    setBgmVolume(clampedVolume);
    localStorage.setItem(BGM_VOLUME_KEY, String(clampedVolume));
  }, []);

  const setSFXVolume = useCallback((volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    setSfxVolume(clampedVolume);
    localStorage.setItem(SFX_VOLUME_KEY, String(clampedVolume));
  }, []);

  const playBGM = useCallback(() => {
    if (bgmAudioRef.current && !isMuted) {
      bgmAudioRef.current.play().catch(err => logger.log('BGM play error:', err));
    }
  }, [isMuted]);

  const stopBGM = useCallback(() => {
    if (bgmAudioRef.current) {
      bgmAudioRef.current.pause();
      bgmAudioRef.current.currentTime = 0;
    }
  }, []);

  const playCollectSound = useCallback(() => {
    if (coinAudioRef.current && !isMuted) {
      coinAudioRef.current.currentTime = 0;
      coinAudioRef.current.play().catch(err => logger.log('Collect sound error:', err));
    }
  }, [isMuted]);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3) => {
    if (!audioContextRef.current || isMuted) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    const adjustedVolume = volume * sfxVolume;
    gainNode.gain.setValueAtTime(adjustedVolume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }, [isMuted, sfxVolume]);

  const playCoinSound = useCallback(() => {
    if (!audioContextRef.current || isMuted) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);

    const adjustedVolume = 0.3 * sfxVolume;
    gainNode.gain.setValueAtTime(adjustedVolume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.15);
  }, [isMuted, sfxVolume]);

  const playRareCoinSound = useCallback(() => {
    if (!audioContextRef.current || isMuted) return;

    const ctx = audioContextRef.current;
    
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1000, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.1);
    const adjustedVolume1 = 0.3 * sfxVolume;
    gain1.gain.setValueAtTime(adjustedVolume1, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.2);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1500, ctx.currentTime + 0.05);
    osc2.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 0.15);
    const adjustedVolume2 = 0.2 * sfxVolume;
    gain2.gain.setValueAtTime(adjustedVolume2, ctx.currentTime + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
    osc2.start(ctx.currentTime + 0.05);
    osc2.stop(ctx.currentTime + 0.25);
  }, [isMuted, sfxVolume]);

  const playFallSound = useCallback(() => {
    if (!audioContextRef.current || isMuted) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(400, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.5);

    const adjustedVolume = 0.2 * sfxVolume;
    gainNode.gain.setValueAtTime(adjustedVolume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.5);
  }, [isMuted, sfxVolume]);

  const playSuccessSound = useCallback(() => {
    if (!audioContextRef.current || isMuted) return;

    const ctx = audioContextRef.current;
    
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(400, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.2);
  }, [isMuted]);

  const playExtendSound = useCallback(() => {
    if (!audioContextRef.current || isMuted) return;

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(200, ctx.currentTime);

    const adjustedVolume = 0.05 * sfxVolume;
    gainNode.gain.setValueAtTime(adjustedVolume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  }, [isMuted, sfxVolume]);

  return {
    playCoinSound,
    playRareCoinSound,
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
    setSFXVolume,
  };
};
