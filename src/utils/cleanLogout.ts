import { logger } from './logger';

interface LogoutOptions {
  clearFavorites?: boolean;
  clearCart?: boolean;
  clearAllCaches?: boolean;
}

export async function cleanLogout(options: LogoutOptions = {}): Promise<void> {
  const {
    clearFavorites = false,
    clearCart = true,
    clearAllCaches = false,
  } = options;

  logger.info('[Logout] Starting clean logout process...');
  const startTime = performance.now();

  try {
    // 1. Limpar cookies do Supabase (legado)
    logger.info('[Logout] Clearing cookies...');
    document.cookie.split(';').forEach(cookie => {
      const [name] = cookie.split('=');
      if (name.trim().startsWith('sb-')) {
        document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Strict; Secure`;
      }
    });

    // 3. Limpar sessionStorage completamente
    logger.info('[Logout] Clearing sessionStorage...');
    sessionStorage.clear();

    // 4. Limpar localStorage seletivamente (manter preferências)
    logger.info('[Logout] Clearing sensitive localStorage items...');
    const keysToKeep = ['divulga-theme'];
    // divulga-carts is NOT in keysToKeep, so it will be cleared on logout

    if (localStorage.getItem('rememberMe') === 'true') {
      keysToKeep.push('savedEmail', 'rememberMe');
    }

    Object.keys(localStorage).forEach(key => {
      if (!keysToKeep.includes(key)) {
        localStorage.removeItem(key);
      }
    });

    // 5. Limpar Cache Storage (Service Worker) - opcional
    if (clearAllCaches && 'caches' in window) {
      logger.info('[Logout] Clearing Cache Storage...');
      const cacheNames = await caches.keys();
      const dynamicCaches = cacheNames.filter(name => name.includes('dynamic'));
      await Promise.all(dynamicCaches.map(name => caches.delete(name)));
    }

    const endTime = performance.now();
    logger.info(`[Logout] Clean logout completed in ${(endTime - startTime).toFixed(2)}ms`);
  } catch (error) {
    logger.error('[Logout] Error during logout:', error);
  }
}

