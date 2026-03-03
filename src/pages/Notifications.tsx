import React, { useState } from 'react';
import Header from '@/components/Header';
import {
  Check, CheckCheck, Bell, Trash2, BellOff,
  Info, CheckCircle2, AlertTriangle, XCircle,
  Megaphone, Store, ShoppingBag, Image, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import BottomNavigation from '@/components/BottomNavigation';
import { useNotifications, type Notification } from '@/hooks/useNotifications';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow, isToday, isYesterday, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// ─── Icon & color by notification type ──────────────────────────────────────
const getNotificationStyle = (notification: Notification) => {
  const type = notification.type;
  const relatedType = notification.related_type;

  if (relatedType === 'business') return {
    icon: Store,
    bg: 'bg-blue-500/10',
    iconColor: 'text-blue-500',
    dot: 'bg-blue-500',
  };
  if (relatedType === 'sell_item' || relatedType === 'advertisement') return {
    icon: Megaphone,
    bg: 'bg-purple-500/10',
    iconColor: 'text-purple-500',
    dot: 'bg-purple-500',
  };

  switch (type) {
    case 'success':
      return { icon: CheckCircle2, bg: 'bg-green-500/10', iconColor: 'text-green-500', dot: 'bg-green-500' };
    case 'warning':
      return { icon: AlertTriangle, bg: 'bg-orange-500/10', iconColor: 'text-orange-500', dot: 'bg-orange-500' };
    case 'error':
      return { icon: XCircle, bg: 'bg-destructive/10', iconColor: 'text-destructive', dot: 'bg-destructive' };
    default:
      return { icon: Info, bg: 'bg-primary/10', iconColor: 'text-primary', dot: 'bg-primary' };
  }
};

// ─── Date group label ────────────────────────────────────────────────────────
const getDateLabel = (dateStr: string) => {
  const date = new Date(dateStr);
  if (isToday(date)) return 'Hoje';
  if (isYesterday(date)) return 'Ontem';
  return format(date, "d 'de' MMMM", { locale: ptBR });
};

// ─── Group notifications by date ─────────────────────────────────────────────
const groupByDate = (notifications: Notification[]) => {
  const groups: { label: string; items: Notification[] }[] = [];
  const seen = new Map<string, number>();

  for (const n of notifications) {
    const label = getDateLabel(n.created_at);
    if (seen.has(label)) {
      groups[seen.get(label)!].items.push(n);
    } else {
      seen.set(label, groups.length);
      groups.push({ label, items: [n] });
    }
  }
  return groups;
};

// ─── Single notification card ────────────────────────────────────────────────
const NotificationCard: React.FC<{
  notification: Notification;
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: (n: Notification) => void;
}> = ({ notification, onRead, onDelete, onClick }) => {
  const style = getNotificationStyle(notification);
  const Icon = style.icon;
  const canDelete = notification.can_delete === undefined || notification.can_delete === true;
  const isUnread = !notification.read;

  const timeStr = formatDistanceToNow(new Date(notification.created_at), {
    addSuffix: true,
    locale: ptBR,
  });

  return (
    <div
      className={`relative flex gap-3 p-3.5 rounded-xl border cursor-pointer transition-all duration-200 group
        ${isUnread
          ? 'bg-primary/5 border-primary/20 hover:bg-primary/8'
          : 'bg-card border-border hover:bg-muted/40'}
      `}
      onClick={() => onClick(notification)}
    >
      {/* Unread dot */}
      {isUnread && (
        <span className={`absolute top-3.5 right-3.5 w-2 h-2 rounded-full ${style.dot} ring-2 ring-background`} />
      )}

      {/* Icon */}
      <div className={`shrink-0 mt-0.5 w-9 h-9 rounded-full flex items-center justify-center ${style.bg}`}>
        <Icon className={`h-4 w-4 ${style.iconColor}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pr-4">
        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
          <p className={`text-sm font-semibold leading-tight ${isUnread ? 'text-foreground' : 'text-foreground/80'}`}>
            {notification.title}
          </p>
          {notification.todos && (
            <Badge variant="secondary" className="text-[9px] h-4 px-1.5 font-medium">GLOBAL</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {notification.message}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[10px] text-muted-foreground/70">{timeStr}</span>
          {notification.action_url && (
            <span className="text-[10px] text-primary flex items-center gap-0.5">
              Ver detalhes <ChevronRight className="h-3 w-3" />
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
        {isUnread && (
          <button
            className="p-1.5 rounded-lg hover:bg-muted text-primary opacity-0 group-hover:opacity-100 transition-opacity"
            title="Marcar como lida"
            onClick={e => { e.stopPropagation(); onRead(notification.id); }}
          >
            <Check className="h-3.5 w-3.5" />
          </button>
        )}
        {canDelete && (
          <button
            className="p-1.5 rounded-lg hover:bg-destructive/10 active:bg-destructive/10 text-muted-foreground/50 hover:text-destructive active:text-destructive transition-colors"
            title="Remover"
            onClick={e => { e.stopPropagation(); onDelete(notification.id); }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Main Page ───────────────────────────────────────────────────────────────
const Notifications: React.FC = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  } = useNotifications();

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    if (notification.action_url) {
      const isExternal = /^https?:\/\//i.test(notification.action_url);
      isExternal ? window.open(notification.action_url, '_self') : navigate(notification.action_url);
    }
  };

  const displayed = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;
  const groups = groupByDate(displayed);
  const deletableCount = notifications.filter(n => n.can_delete === undefined || n.can_delete === true).length;

  return (
    <div className="min-h-screen pb-24 bg-background">
      <Header showBackButton title="Notificações" />

      <div className="max-w-lg mx-auto px-3 pt-4 space-y-4">

        {/* Header row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Bell className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Central de Avisos</p>
              <p className="text-xs text-muted-foreground">
                {unreadCount > 0 ? `${unreadCount} não ${unreadCount === 1 ? 'lida' : 'lidas'}` : 'Tudo em dia!'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs px-2.5"
              onClick={() => markAllAsRead()}
              disabled={unreadCount === 0}
            >
              <CheckCheck className="h-3.5 w-3.5 mr-1" />
              Lidas
            </Button>
            {deletableCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs px-2.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => deleteAllNotifications()}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Limpar
              </Button>
            )}
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2">
          {(['all', 'unread'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
                ${filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/70'
                }`}
            >
              {f === 'all' ? 'Todas' : `Não lidas${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
            </button>
          ))}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="p-4 rounded-xl border bg-card animate-pulse">
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-muted shrink-0" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3.5 bg-muted rounded w-2/3" />
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-2.5 bg-muted rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <BellOff className="h-7 w-7 text-muted-foreground" />
            </div>
            <p className="text-base font-semibold text-foreground mb-1">
              {filter === 'unread' ? 'Nenhuma notificação não lida' : 'Nenhuma notificação'}
            </p>
            <p className="text-sm text-muted-foreground max-w-xs">
              {filter === 'unread'
                ? 'Você está em dia com todas as suas notificações.'
                : 'Quando houver novidades, elas aparecerão aqui.'}
            </p>
            {filter === 'unread' && (
              <Button variant="outline" size="sm" className="mt-4" onClick={() => setFilter('all')}>
                Ver todas
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {groups.map(group => (
              <div key={group.label}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-0.5">
                  {group.label}
                </p>
                <div className="space-y-2">
                  {group.items.map(n => (
                    <NotificationCard
                      key={n.id}
                      notification={n}
                      onRead={markAsRead}
                      onDelete={deleteNotification}
                      onClick={handleNotificationClick}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
};

export default Notifications;
