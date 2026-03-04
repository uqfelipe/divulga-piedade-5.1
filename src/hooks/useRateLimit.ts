import { useCallback, useRef } from 'react';

/**
 * Hook para rate limiting no cliente.
 * Previne cliques repetidos em ações sensíveis (pagamentos, deleções, envios).
 *
 * @param cooldownMs Tempo mínimo entre execuções (padrão: 2000ms)
 * @returns { rateLimitedAction, isLocked }
 */
export function useRateLimit(cooldownMs = 2000) {
  const lastCallRef = useRef<number>(0);
  const isLockedRef = useRef(false);

  const rateLimitedAction = useCallback(
    async <T>(action: () => Promise<T> | T): Promise<T | null> => {
      const now = Date.now();
      if (now - lastCallRef.current < cooldownMs || isLockedRef.current) {
        return null;
      }

      lastCallRef.current = now;
      isLockedRef.current = true;

      try {
        return await action();
      } finally {
        // Liberar após cooldown
        setTimeout(() => {
          isLockedRef.current = false;
        }, cooldownMs);
      }
    },
    [cooldownMs]
  );

  return { rateLimitedAction, isLocked: isLockedRef };
}
