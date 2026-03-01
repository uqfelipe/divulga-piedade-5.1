import { useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { offlineActionsDB } from '@/utils/offlineActions';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import { toast } from 'sonner';

/**
 * Hook que sincroniza dados automaticamente quando a conexão é restaurada:
 * 1. Invalida queries stale do React Query para buscar dados frescos
 * 2. Processa ações offline pendentes do IndexedDB
 */
export function useBackgroundSync() {
  const queryClient = useQueryClient();
  const isSyncing = useRef(false);

  const processOfflineActions = useCallback(async (): Promise<number> => {
    let synced = 0;
    try {
      const actions = await offlineActionsDB.getPendingActions();
      if (actions.length === 0) return 0;

      window.dispatchEvent(new CustomEvent('syncStart'));

      for (const action of actions) {
        try {
          await offlineActionsDB.updateAction(action.id, { status: 'syncing' });

          const table = action.table as any;

          if (action.action === 'insert') {
            await supabase.from(table).insert(action.data);
          } else if (action.action === 'update') {
            const { id, ...rest } = action.data;
            await supabase.from(table).update(rest).eq('id', id);
          } else if (action.action === 'delete') {
            await supabase.from(table).delete().eq('id', action.data.id);
          }

          await offlineActionsDB.removeAction(action.id);
          synced++;
        } catch (err) {
          logger.error(`Failed to sync action ${action.id}:`, err);
          const retries = (action.retryCount || 0) + 1;
          if (retries >= 3) {
            await offlineActionsDB.updateAction(action.id, { status: 'failed', retryCount: retries });
          } else {
            await offlineActionsDB.updateAction(action.id, { status: 'pending', retryCount: retries });
          }
        }
      }
    } catch (err) {
      logger.error('Background sync failed:', err);
    }

    window.dispatchEvent(new CustomEvent('syncComplete'));
    return synced;
  }, []);

  const sync = useCallback(async () => {
    if (isSyncing.current) return;
    isSyncing.current = true;

    try {
      // 1. Invalidar queries para buscar dados frescos
      await queryClient.invalidateQueries();

      // 2. Processar ações offline pendentes
      const synced = await processOfflineActions();

      if (synced > 0) {
        toast.success(`${synced} ${synced === 1 ? 'ação sincronizada' : 'ações sincronizadas'}`, {
          duration: 3000,
        });
      }
    } finally {
      isSyncing.current = false;
    }
  }, [queryClient, processOfflineActions]);

  useEffect(() => {
    const handleConnectionRestored = () => {
      logger.info('Connection restored – starting background sync');
      sync();
    };

    window.addEventListener('connectionRestored', handleConnectionRestored);
    return () => {
      window.removeEventListener('connectionRestored', handleConnectionRestored);
    };
  }, [sync]);
}
