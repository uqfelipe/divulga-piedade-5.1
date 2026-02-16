import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePendingActions } from '@/hooks/usePendingActions';
import { WifiOff, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function OfflineIndicator() {
  const { isOnline } = useOnlineStatus();
  const { pendingCount, isSyncing } = usePendingActions();

  // Don't show anything if online and no pending actions
  if (isOnline && pendingCount === 0 && !isSyncing) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={cn(
          "fixed top-16 left-1/2 -translate-x-1/2 z-50",
          "flex items-center gap-2 px-4 py-2 rounded-full shadow-lg",
          "text-sm font-medium",
          !isOnline 
            ? "bg-destructive text-destructive-foreground" 
            : isSyncing 
              ? "bg-primary text-primary-foreground"
              : "bg-warning text-warning-foreground"
        )}
      >
        {!isOnline ? (
          <>
            <WifiOff className="h-4 w-4" />
            <span>Sem conexão</span>
            {pendingCount > 0 && (
              <span className="bg-background/20 px-2 py-0.5 rounded-full text-xs">
                {pendingCount} pendente{pendingCount > 1 ? 's' : ''}
              </span>
            )}
          </>
        ) : isSyncing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Sincronizando...</span>
          </>
        ) : pendingCount > 0 ? (
          <>
            <Cloud className="h-4 w-4" />
            <span>{pendingCount} ação{pendingCount > 1 ? 'ões' : ''} pendente{pendingCount > 1 ? 's' : ''}</span>
          </>
        ) : null}
      </motion.div>
    </AnimatePresence>
  );
}
