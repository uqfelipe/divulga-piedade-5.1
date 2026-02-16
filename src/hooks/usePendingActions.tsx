import { useState, useEffect, useCallback } from 'react';
import { offlineActionsDB, OfflineAction } from '@/utils/offlineActions';
import { logger } from '@/utils/logger';

export function usePendingActions() {
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingActions, setPendingActions] = useState<OfflineAction[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchPendingActions = useCallback(async () => {
    try {
      const actions = await offlineActionsDB.getPendingActions();
      setPendingActions(actions);
      setPendingCount(actions.length);
    } catch (error) {
      logger.error('Failed to fetch pending actions:', error);
    }
  }, []);

  useEffect(() => {
    fetchPendingActions();

    // Listen for changes
    const handleChange = () => {
      fetchPendingActions();
    };

    const handleSyncStart = () => {
      setIsSyncing(true);
    };

    const handleSyncComplete = () => {
      setIsSyncing(false);
      fetchPendingActions();
    };

    window.addEventListener('offlineActionsChanged', handleChange);
    window.addEventListener('syncStart', handleSyncStart);
    window.addEventListener('syncComplete', handleSyncComplete);

    return () => {
      window.removeEventListener('offlineActionsChanged', handleChange);
      window.removeEventListener('syncStart', handleSyncStart);
      window.removeEventListener('syncComplete', handleSyncComplete);
    };
  }, [fetchPendingActions]);

  const clearAction = useCallback(async (id: string) => {
    await offlineActionsDB.removeAction(id);
  }, []);

  const clearAllActions = useCallback(async () => {
    await offlineActionsDB.clearAll();
  }, []);

  return {
    pendingCount,
    pendingActions,
    isSyncing,
    clearAction,
    clearAllActions,
    refresh: fetchPendingActions
  };
}
