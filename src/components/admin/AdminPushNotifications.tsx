import React, { useState } from 'react';
import { Bell, Send, Link as LinkIcon, Eye, AlertTriangle, RefreshCw, Trash2, Loader2 } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToastNotification } from '@/hooks/common/useToastNotification';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MAX_TITLE = 50;
const MAX_MESSAGE = 200;
const GLOBAL_USER_ID = '00000000-0000-0000-0000-000000000000';

type NotificationType = 'info' | 'success' | 'warning' | 'error';

const typeConfig: Record<NotificationType, { label: string; color: string }> = {
  info: { label: 'Informação', color: 'bg-blue-500' },
  success: { label: 'Sucesso', color: 'bg-green-500' },
  warning: { label: 'Aviso', color: 'bg-yellow-500' },
  error: { label: 'Urgente', color: 'bg-destructive' },
};

const AdminPushNotifications: React.FC = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState<NotificationType>('info');
  const [isSending, setIsSending] = useState(false);
  const { showSuccess, showError } = useToastNotification();
  const queryClient = useQueryClient();

  const isValid = title.trim().length > 0 && message.trim().length > 0;

  // Fetch global notifications history
  const { data: notifications = [], isLoading: loadingHistory, refetch } = useQuery({
    queryKey: ['admin-global-notifications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('todos', true)
        .order('created_at', { ascending: false })
        .limit(30);

      if (error) throw error;
      return data;
    },
  });

  // Send notification mutation
  const sendMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('notifications').insert({
        user_id: GLOBAL_USER_ID,
        title: title.trim(),
        message: message.trim(),
        type,
        action_url: url.trim() || null,
        todos: true,
        can_delete: false,
        read: false,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      showSuccess('Notificação enviada!', 'Todos os usuários receberão a notificação.');
      setTitle('');
      setMessage('');
      setUrl('');
      setType('info');
      queryClient.invalidateQueries({ queryKey: ['admin-global-notifications'] });
    },
    onError: (err: any) => {
      showError('Erro ao enviar', err.message || 'Tente novamente.');
    },
  });

  // Delete notification mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('notifications').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      showSuccess('Removida', 'Notificação removida com sucesso.');
      queryClient.invalidateQueries({ queryKey: ['admin-global-notifications'] });
    },
    onError: (err: any) => {
      showError('Erro', err.message);
    },
  });

  const handleSend = () => {
    if (!isValid) return;
    setIsSending(true);
    sendMutation.mutate(undefined, { onSettled: () => setIsSending(false) });
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5 text-primary" />
              Enviar Notificação Global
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
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as NotificationType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(typeConfig).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${cfg.color}`} />
                        {cfg.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="push-url" className="flex items-center gap-1.5">
                <LinkIcon className="h-3.5 w-3.5" />
                URL de redirecionamento (opcional)
              </Label>
              <Input
                id="push-url"
                placeholder="/news ou https://divulgacaratinga.com/news"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="w-full mt-2" disabled={!isValid || isSending}>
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
                    Esta notificação será visível para <strong>todos os usuários</strong> do site. Deseja continuar?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSend}>Enviar agora</AlertDialogAction>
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
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-xs text-muted-foreground">Divulga Caratinga • agora</p>
                    <span className={`w-2 h-2 rounded-full ${typeConfig[type].color}`} />
                  </div>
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
              Aparecerá no sino de notificações e na página de notificações de todos os usuários
            </p>
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bell className="h-5 w-5 text-primary" />
            Histórico de Notificações Globais
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={loadingHistory}>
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
              Nenhuma notificação global enviada ainda.
            </p>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div key={notif.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm truncate">{notif.title}</p>
                        <Badge variant="outline" className="text-xs capitalize">
                          {typeConfig[notif.type as NotificationType]?.label || notif.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{notif.message}</p>
                      {notif.action_url && (
                        <p className="text-xs text-primary mt-1 truncate">{notif.action_url}</p>
                      )}
                      <span className="text-xs text-muted-foreground mt-1 block">
                        {format(new Date(notif.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </span>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remover notificação?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta notificação será removida para todos os usuários.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMutation.mutate(notif.id)}>
                            Remover
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPushNotifications;
