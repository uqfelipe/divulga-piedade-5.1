import { useCallback } from 'react';
import { logger } from '@/utils/logger';

export const useGameVibration = () => {
  const vibrate = useCallback((pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (error) {
        logger.log('Vibration not supported or failed:', error);
      }
    }
  }, []);

  const vibrateCoin = useCallback(() => {
    vibrate(20); // Vibração curta para moeda normal
  }, [vibrate]);

  const vibrateRareCoin = useCallback(() => {
    vibrate([30, 20, 30]); // Padrão de vibração para moeda rara
  }, [vibrate]);

  const vibrateFall = useCallback(() => {
    vibrate([100, 50, 100]); // Vibração forte para queda
  }, [vibrate]);

  const vibrateSuccess = useCallback(() => {
    vibrate([20, 30, 40]); // Vibração crescente para sucesso
  }, [vibrate]);

  const vibrateExtend = useCallback(() => {
    vibrate(10); // Vibração muito leve durante extensão
  }, [vibrate]);

  return {
    vibrate,
    vibrateCoin,
    vibrateRareCoin,
    vibrateFall,
    vibrateSuccess,
    vibrateExtend
  };
};
