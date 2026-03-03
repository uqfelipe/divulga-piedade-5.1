import React, { useState, useEffect } from 'react';
import { Bell, Send, Link as LinkIcon, Eye, AlertTriangle, BarChart3, RefreshCw, MousePointerClick, Users, XCircle, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToastNotification } from '@/hooks/common/useToastNotification';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MAX_TITLE = 50;
const MAX_MESSAGE = 200;

interface PushNotification {
  id: string;
  onesignal_id: string;
  title: string;
  message: string;
  url: string | null;
  segment: string;
  recipients: number;
  created_at: string;
}

interface NotificationStats {
  successful: number;
  failed: number;
  errored: number;
  converted: number;
  remaining: number;
}

const AdminPushNotifications: React.FC = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [statsMap, setStatsMap] = useState<Record<string, NotificationStats | 'loading' | 'error'>>({});
  const { showSuccess, showError } = useToastNotification();

  const isValid = title.trim().length > 0 && message.trim().length > 0;

  const fetchHistory = async () => {
    setLoadingHistory(true);
    const { data, error } = await supabase
      .from('push_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (!error && data) {
      setNotifications(data as PushNotification[]);
    }
    setLoadingHistory(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSend = async () => {
    if (!isValid) return;
    setIsSending(true);

    try {
      const { data, error } = await supabase.functions.invoke('send-push-notification', {
        body: {
          title: title.trim(),
          message: message.trim(),
          url: url.trim() || undefined,
        },
      });

      if (error) throw error;

      if (data?.success) {
        showSuccess(
          'Notificação enviada!',
          `Enviada para ${data.recipients ?? 0} dispositivo(s).`
        );
        setTitle('');
        setMessage('');
        setUrl('');
        fetchHistory();
      } else {
        throw new Error(data?.error || 'Erro desconhecido');
      }
    } catch (err: any) {
      console.error('Push error:', err);
      showError('Erro ao enviar', err.message || 'Tente novamente.');
    } finally {
      setIsSending(false);
    }
  };

  const fetchStats = async (onesignalId: string) => {
    setStatsMap(prev => ({ ...prev, [onesignalId]: 'loading' }));

    try {
      const { data, error } = await supabase.functions.invoke('push-notification-stats', {
        body: { onesignal_id: onesignalId },
      });

      if (error) throw error;

      setStatsMap(prev => ({ ...prev, [onesignalId]: data as NotificationStats }));
    } catch {
      setStatsMap(prev => ({ ...prev, [onesignalId]: 'error' }));
    }
  };

  const getClickRate = (stats: NotificationStats) => {
    if (stats.successful === 0) return '0%';
    return ((stats.converted / stats.successful) * 100).toFixed(1) + '%';
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5 text-primary" />
              Enviar Notificação Push
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="push-title">Título *</Label>
              <Input
                id="push-title"
                placeholder="Ex: Nova notícia publicada!"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, MAX_TITLE))}
                maxLength={MAX_TITLE}
              />
              <p className="text-xs text-muted-foreground text-right">
                {title.length}/{MAX_TITLE}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="push-message">Mensagem *</Label>
              <Textarea
                id="push-message"
                placeholder="Ex: Confira as últimas novidades da cidade..."
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE))}
                maxLength={MAX_MESSAGE}
                rows={3}
              />
              <p className="text-xs text-muted-foreground text-right">
                {message.length}/{MAX_MESSAGE}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="push-url" className="flex items-center gap-1.5">
                <LinkIcon className="h-3.5 w-3.5" />
                URL de redirecionamento (opcional)
              </Label>
              <Input
                id="push-url"
                placeholder="https://divulgacaratinga.com/news"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                type="url"
              />
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  className="w-full mt-2"
                  disabled={!isValid || isSending}
                >
                  <Send className="h-4 w-4 mr-2" />
                  {isSending ? 'Enviando...' : 'Enviar Notificação'}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    Confirmar envio
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta notificação será enviada para <strong>todos os usuários inscritos</strong>. Deseja continuar?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSend}>
                    Enviar agora
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Eye className="h-5 w-5 text-muted-foreground" />
              Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/50 rounded-xl p-4 border">
              <div className="flex items-start gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="App icon"
                  className="w-10 h-10 rounded-lg flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground mb-0.5">
                    Divulga Caratinga • agora
                  </p>
                  <p className="font-semibold text-sm truncate">
                    {title || 'Título da notificação'}
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {message || 'Mensagem da notificação aparece aqui...'}
                  </p>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Visualização aproximada — pode variar entre dispositivos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* History & Analytics */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="h-5 w-5 text-primary" />
            Histórico de Notificações
          </CardTitle>
          <Button variant="outline" size="sm" onClick={fetchHistory} disabled={loadingHistory}>
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loadingHistory ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nenhuma notificação enviada ainda.
            </p>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => {
                const stats = statsMap[notif.onesignal_id];
                const isLoading = stats === 'loading';
                const isError = stats === 'error';
                const hasStats = stats && stats !== 'loading' && stats !== 'error';

                return (
                  <div key={notif.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm truncate">{notif.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">{notif.message}</p>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <Badge variant="secondary" className="text-xs">
                            <Users className="h-3 w-3 mr-1" />
                            {notif.recipients} destinatário(s)
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(notif.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchStats(notif.onesignal_id)}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <BarChart3 className="h-4 w-4 mr-1.5" />
                            Stats
                          </>
                        )}
                      </Button>
                    </div>

                    {isError && (
                      <p className="text-sm text-destructive">Erro ao carregar estatísticas.</p>
                    )}

                    {hasStats && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-muted/50 rounded-lg p-3 text-center">
                          <Users className="h-4 w-4 mx-auto mb-1 text-primary" />
                          <p className="text-lg font-bold">{(stats as NotificationStats).successful}</p>
                          <p className="text-xs text-muted-foreground">Entregues</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3 text-center">
                          <MousePointerClick className="h-4 w-4 mx-auto mb-1 text-green-500" />
                          <p className="text-lg font-bold">{(stats as NotificationStats).converted}</p>
                          <p className="text-xs text-muted-foreground">Clicaram</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3 text-center">
                          <XCircle className="h-4 w-4 mx-auto mb-1 text-destructive" />
                          <p className="text-lg font-bold">{(stats as NotificationStats).failed}</p>
                          <p className="text-xs text-muted-foreground">Falharam</p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-3 text-center">
                          <BarChart3 className="h-4 w-4 mx-auto mb-1 text-blue-500" />
                          <p className="text-lg font-bold">{getClickRate(stats as NotificationStats)}</p>
                          <p className="text-xs text-muted-foreground">Taxa de clique</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPushNotifications;
