import { useCallback } from 'react';
import { offlineActionsDB, isOnline, OfflineAction } from '@/utils/offlineActions';
import { useToast } from '@/hooks/use-toast';
import { logger } from '@/utils/logger';

type ActionType = OfflineAction['type'];
type ActionOperation = OfflineAction['action'];

interface OfflineActionOptions {
  type: ActionType;
  action: ActionOperation;
  table: string;
  data: Record<string, any>;
  userId: string;
  optimisticData?: Record<string, any>;
  onOptimisticUpdate?: () => void;
  onRevert?: () => void;
}

export function useOfflineAction() {
  const { toast } = useToast();

  const executeWithOfflineSupport = useCallback(async (
    onlineAction: () => Promise<boolean>,
    options: OfflineActionOptions
  ): Promise<{ success: boolean; offline: boolean }> => {
    // If online, try to execute immediately
    if (isOnline()) {
      try {
        const success = await onlineAction();
        return { success, offline: false };
      } catch (error) {
        logger.error('Online action failed:', error);
        // If online action fails, don't save offline - let the error propagate
        return { success: false, offline: false };
      }
    }

    // If offline, apply optimistic update and save to IndexedDB
    try {
      // Apply optimistic update
      if (options.onOptimisticUpdate) {
        options.onOptimisticUpdate();
      }

      // Save action to IndexedDB
      await offlineActionsDB.addAction({
        type: options.type,
        action: options.action,
        table: options.table,
        data: options.data,
        userId: options.userId,
        optimisticData: options.optimisticData
      });

      toast({
        title: "Ação salva",
        description: "Será sincronizada quando a conexão voltar.",
        duration: 3000,
      });

      return { success: true, offline: true };
    } catch (error) {
      logger.error('Failed to save offline action:', error);
      
      // Revert optimistic update on failure
      if (options.onRevert) {
        options.onRevert();
      }

      toast({
        title: "Erro",
        description: "Não foi possível salvar a ação offline.",
        variant: "destructive",
        duration: 3000,
      });

      return { success: false, offline: true };
    }
  }, [toast]);

  return { executeWithOfflineSupport };
}
