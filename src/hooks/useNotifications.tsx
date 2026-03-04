import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useCallback, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { logger } from '@/utils/logger';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  action_url: string | null;
  related_type: string | null;
  related_id: string | null;
  created_at: string;
  can_delete?: boolean;
  todos?: boolean;
}

const MAX_LOCAL_NOTIFICATIONS = 100;
const MAX_DELETED_IDS = 500;
const STORAGE_KEY_PREFIX = 'app-notifications-';
const DELETED_KEY_PREFIX = 'app-notifications-deleted-';

function getStorageKey(userId: string) {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

function getDeletedKey(userId: string) {
  return `${DELETED_KEY_PREFIX}${userId}`;
}

function loadLocal(userId: string): Notification[] {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocal(userId: string, notifications: Notification[]) {
  try {
    const trimmed = notifications.slice(0, MAX_LOCAL_NOTIFICATIONS);
    localStorage.setItem(getStorageKey(userId), JSON.stringify(trimmed));
  } catch (e) {
    logger.error('Failed to save notifications to localStorage:', e);
  }
}

function loadDeletedIds(userId: string): Set<string> {
  try {
    const raw = localStorage.getItem(getDeletedKey(userId));
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveDeletedIds(userId: string, ids: Set<string>) {
  try {
    // Keep only the most recent MAX_DELETED_IDS (FIFO)
    const arr = Array.from(ids);
    const trimmed = arr.length > MAX_DELETED_IDS ? arr.slice(arr.length - MAX_DELETED_IDS) : arr;
    localStorage.setItem(getDeletedKey(userId), JSON.stringify(trimmed));
  } catch (e) {
    logger.error('Failed to save deleted IDs to localStorage:', e);
  }
}

/** Merge DB notifications into local list (no duplicates by id, respecting deleted) */
function mergeNotifications(local: Notification[], fromDb: Notification[], deletedIds: Set<string>): Notification[] {
  const existingIds = new Set(local.map(n => n.id));
  const newOnes = fromDb.filter(n => !existingIds.has(n.id) && !deletedIds.has(n.id));
  const merged = [...newOnes, ...local].filter(n => !deletedIds.has(n.id)).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  return merged.slice(0, MAX_LOCAL_NOTIFICATIONS);
}

export const useNotifications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [localNotifications, setLocalNotifications] = useState<Notification[]>([]);

  const userId = user?.id;

  // Load from localStorage on mount / user change
  useEffect(() => {
    if (userId) {
      const deletedIds = loadDeletedIds(userId);
      const local = loadLocal(userId);
      const filtered = local.filter(n => !deletedIds.has(n.id));
      if (filtered.length !== local.length) saveLocal(userId, filtered);
      setLocalNotifications(filtered);
    } else {
      setLocalNotifications([]);
    }
  }, [userId]);

  // Fetch from DB (sync new ones into localStorage)
  useQuery({
    queryKey: ['notifications-sync', userId],
    queryFn: async () => {
      if (!userId) return [];

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .or(`user_id.eq.${userId},todos.eq.true`)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      const dbNotifications = (data || []) as Notification[];
      const current = loadLocal(userId);
      const deletedIds = loadDeletedIds(userId);
      const merged = mergeNotifications(current, dbNotifications, deletedIds);
      saveLocal(userId, merged);
      setLocalNotifications(merged);

      return dbNotifications;
    },
    enabled: !!userId,
    staleTime: 60_000,
  });

  // Realtime subscriptions
  useEffect(() => {
    if (!userId) return;

    const handleNewNotification = (payload: any) => {
      if (payload.eventType === 'INSERT') {
        const newNotification = payload.new as Notification;
        const deletedIds = loadDeletedIds(userId);
        if (deletedIds.has(newNotification.id)) return;

        logger.log('New notification received via realtime:', newNotification.title);

        setLocalNotifications(prev => {
          const updated = mergeNotifications(prev, [newNotification], deletedIds);
          saveLocal(userId, updated);
          return updated;
        });

        toast({
          title: newNotification.title,
          description: newNotification.message,
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ['notifications-sync'] });
      }
    };

    const personalChannel = supabase
      .channel('notifications-personal')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        handleNewNotification
      )
      .subscribe();

    const globalChannel = supabase
      .channel('notifications-global-todos')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: 'todos=eq.true' },
        handleNewNotification
      )
      .subscribe();

    return () => {
      supabase.removeChannel(personalChannel);
      supabase.removeChannel(globalChannel);
    };
  }, [userId, queryClient, toast]);

  // ── Local-only actions ──

  const markAsRead = useCallback((notificationId: string) => {
    if (!userId) return;
    setLocalNotifications(prev => {
      const updated = prev.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      );
      saveLocal(userId, updated);
      return updated;
    });
  }, [userId]);

  const markAllAsRead = useCallback(() => {
    if (!userId) return;
    setLocalNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      saveLocal(userId, updated);
      return updated;
    });
    toast({
      title: "Notificações",
      description: "Todas as notificações foram marcadas como lidas",
    });
  }, [userId, toast]);

  const deleteNotification = useCallback((notificationId: string) => {
    if (!userId) return;
    const deletedIds = loadDeletedIds(userId);
    deletedIds.add(notificationId);
    saveDeletedIds(userId, deletedIds);

    setLocalNotifications(prev => {
      const updated = prev.filter(n => n.id !== notificationId);
      saveLocal(userId, updated);
      return updated;
    });
    toast({
      title: "Notificação removida",
      description: "A notificação foi removida com sucesso",
    });
  }, [userId, toast]);

  const deleteAllNotifications = useCallback(() => {
    if (!userId) return;
    const deletedIds = loadDeletedIds(userId);
    localNotifications.forEach(n => {
      if (n.can_delete !== false) deletedIds.add(n.id);
    });
    saveDeletedIds(userId, deletedIds);

    setLocalNotifications(prev => {
      const updated = prev.filter(n => n.can_delete === false);
      saveLocal(userId, updated);
      return updated;
    });
    toast({
      title: "Notificações limpas",
      description: "As notificações deletáveis foram removidas com sucesso",
    });
  }, [userId, toast, localNotifications]);

  const unreadCount = localNotifications.filter(n => !n.read).length;

  return {
    notifications: localNotifications,
    unreadCount,
    isLoading: false,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  };
};
