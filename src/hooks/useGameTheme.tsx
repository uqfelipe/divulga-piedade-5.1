import { useState, useCallback, useEffect } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import { logger } from '@/utils/logger';

type GameTheme = 'day' | 'night';

interface ThemeColors {
  skyGradientStart: string;
  skyGradientEnd: string;
  ground: string;
  platform: string;
  mountainLight: string;
  mountainDark: string;
  grass: string;
  grassDark: string;
  grassLight: string;
}

const dayColors: ThemeColors = {
  skyGradientStart: '#87CEEB',
  skyGradientEnd: '#E0F6FF',
  ground: 'hsl(88, 55%, 52%)',
  platform: '#333',
  mountainLight: '#9CCC65',
  mountainDark: '#7CB342',
  grass: '#7CB342',
  grassDark: '#689F38',
  grassLight: '#8BC34A',
};

const nightColors: ThemeColors = {
  skyGradientStart: '#0B1026',
  skyGradientEnd: '#1a237e',
  ground: 'hsl(88, 35%, 25%)',
  platform: '#1a1a1a',
  mountainLight: '#263238',
  mountainDark: '#1a237e',
  grass: '#2E5A1F',
  grassDark: '#1B3612',
  grassLight: '#3E6D2F',
};

export const useGameTheme = () => {
  const { theme: appTheme } = useTheme();
  
  // Sincronizar automaticamente com o tema do app
  const [theme, setTheme] = useState<GameTheme>(
    appTheme === 'dark' ? 'night' : 'day'
  );

  // Atualizar quando o tema do app mudar
  useEffect(() => {
    setTheme(appTheme === 'dark' ? 'night' : 'day');
    logger.log('[GameTheme] App theme changed to:', appTheme, '-> Game theme:', appTheme === 'dark' ? 'night' : 'day');
  }, [appTheme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const newTheme = prev === 'day' ? 'night' : 'day';
      logger.log('[GameTheme] Manual toggle:', newTheme);
      return newTheme;
    });
  }, []);

  const colors = theme === 'day' ? dayColors : nightColors;

  return {
    theme,
    toggleTheme,
    colors,
  };
};
