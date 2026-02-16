import React from 'react';
import Header from '@/components/Header';
import { Check, CheckCheck, BellDot, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomNavigation from '@/components/BottomNavigation';
import { useNotifications, type Notification } from '@/hooks/useNotifications';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
const Notifications: React.FC = () => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    deleteBusinessNotifications
  } = useNotifications();
  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    if (notification.action_url) {
      // Detectar se é URL externa (começa com http:// ou https://)
      const isExternalUrl = /^https?:\/\//i.test(notification.action_url);
      if (isExternalUrl) {
        // URL externa - abrir na mesma aba
        window.open(notification.action_url, '_self');
      } else {
        // Caminho interno - usar React Router
        navigate(notification.action_url);
      }
    }
  };

  // Contar notificações deletáveis
  const deletableCount = notifications.filter(n => n.can_delete === undefined || n.can_delete === true).length;
  const formatTimestamp = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), {
        addSuffix: true,
        locale: ptBR
      });
    } catch {
      return timestamp;
    }
  };
  return <div className="min-h-screen pb-20 bg-background">
      <Header showBackButton title="Notificações" />
      
      <div className="max-w-lg mx-auto pt-6 px-[5px] py-0">
        {/* Hero Section */}
        <div className="mb-4 animate-fade-in">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-primary/10 mx-0 px-0 py-0 my-0">
                <BellDot className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                
                <p className="text-xs text-muted-foreground mt-0.5">
                  Acompanhe suas atualizações e            novidades do Aplicativo   
                </p>
              </div>
            </div>
            
            <Button variant="outline" size="sm" onClick={() => markAllAsRead()} disabled={unreadCount === 0} className="text-xs h-8 px-2.5">
              <CheckCheck className="mr-1 h-3.5 w-3.5" />
              Marcar todas
            </Button>
          </div>
        </div>

        {/* Info Bar */}
        <div className="flex items-center justify-between mb-0">
          <div className="flex items-center gap-2">
            {unreadCount > 0 && <div className="bg-primary/10 text-primary text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                {unreadCount} {unreadCount === 1 ? 'nova' : 'novas'}
              </div>}
          </div>
          
          {deletableCount > 0 && <Button variant="outline" size="sm" onClick={() => deleteAllNotifications()} className="text-xs h-8 px-2.5 text-destructive hover:text-destructive/80 hover:bg-destructive/10">
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              Limpar todas
            </Button>}
        </div>

        {isLoading ? <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="p-4 rounded-lg border animate-pulse">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-1/4" />
                  </div>
                </div>
              </div>)}
          </div> : notifications.length === 0 ? <div className="text-center py-16">
            <BellDot className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhuma notificação</h3>
            <p className="text-muted-foreground">
              Você não tem notificações para visualizar no momento.
            </p>
          </div> : <div className="space-y-2">
            {notifications.map(notification => <div key={notification.id} className={`p-3 rounded-lg shadow-sm ${notification.read ? 'bg-background' : 'bg-primary/5'} transition-all cursor-pointer hover:shadow-md`} onClick={() => handleNotificationClick(notification)}>
                <div className="flex gap-2">
                  <div className={`mt-0.5 p-1.5 rounded-full ${notification.read ? 'bg-muted' : 'bg-primary/10'}`}>
                    <BellDot className={`h-3 w-3 ${notification.read ? 'text-muted-foreground' : 'text-primary'}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className={`text-xs font-medium ${notification.read ? '' : 'text-primary'}`}>
                          {notification.title}
                        </h3>
                        {notification.todos && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400 font-medium whitespace-nowrap">
                            GLOBAL
                          </span>}
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {!notification.read && <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={e => {
                    e.stopPropagation();
                    markAsRead(notification.id);
                  }}>
                            <Check className="h-3 w-3 text-primary" />
                          </Button>}
                        {(notification.can_delete === undefined || notification.can_delete === true) && <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive hover:text-destructive/80 hover:bg-destructive/10" onClick={e => {
                    e.stopPropagation();
                    deleteNotification(notification.id);
                  }}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 6h18"></path>
                              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                            </svg>
                          </Button>}
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {notification.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {formatTimestamp(notification.created_at)}
                    </p>
                  </div>
                </div>
              </div>)}
          </div>}
      </div>
      <BottomNavigation />
    </div>;
};
export default Notifications;