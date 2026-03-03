import React, { useState } from 'react';
import { Bell, Send, Link as LinkIcon, Eye, AlertTriangle } from 'lucide-react';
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
import { supabase } from '@/integrations/supabase/client';
import { useToastNotification } from '@/hooks/common/useToastNotification';

const MAX_TITLE = 50;
const MAX_MESSAGE = 200;

const AdminPushNotifications: React.FC = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  const [isSending, setIsSending] = useState(false);
  const { showSuccess, showError } = useToastNotification();

  const isValid = title.trim().length > 0 && message.trim().length > 0;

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
    </div>
  );
};

export default AdminPushNotifications;
