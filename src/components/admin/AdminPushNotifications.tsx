import React, { useState, useMemo } from 'react';
import { Bell, Send, Link as LinkIcon, Eye, AlertTriangle, RefreshCw, Trash2, Loader2, Users, MapPin, User, X, Search } from 'lucide-react';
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
import CityMultiSelect from '@/components/auth/CityMultiSelect';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

const MAX_TITLE = 50;
const MAX_MESSAGE = 200;

type NotificationType = 'info' | 'success' | 'warning' | 'error';
type TargetMode = 'all' | 'city' | 'users';

const typeConfig: Record<NotificationType, { label: string; color: string }> = {
  info: { label: 'Informação', color: 'bg-blue-500' },
  success: { label: 'Sucesso', color: 'bg-green-500' },
  warning: { label: 'Aviso', color: 'bg-yellow-500' },
  error: { label: 'Urgente', color: 'bg-destructive' },
};

const targetModeConfig: Record<TargetMode, { label: string; icon: React.ReactNode; description: string }> = {
  all: { label: 'Todos os usuários', icon: <Users className="h-4 w-4" />, description: 'Todos receberão' },
  city: { label: 'Por cidade', icon: <MapPin className="h-4 w-4" />, description: 'Usuários de cidades específicas' },
  users: { label: 'Usuários específicos', icon: <User className="h-4 w-4" />, description: 'Selecione manualmente' },
};

interface SelectedUser {
  id: string;
  name: string;
  username: string | null;
  avatar_url: string | null;
}

const AdminPushNotifications: React.FC = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState<NotificationType>('info');
  const [targetMode, setTargetMode] = useState<TargetMode>('all');
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<SelectedUser[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [isSending, setIsSending] = useState(false);
  const { showSuccess, showError } = useToastNotification();
  const queryClient = useQueryClient();

  const isValid = useMemo(() => {
    if (!title.trim() || !message.trim()) return false;
    if (targetMode === 'city' && selectedCities.length === 0) return false;
    if (targetMode === 'users' && selectedUsers.length === 0) return false;
    return true;
  }, [title, message, targetMode, selectedCities, selectedUsers]);

  // Search users
  const { data: searchResults = [], isFetching: searchingUsers } = useQuery({
    queryKey: ['admin-user-search', userSearch],
    queryFn: async () => {
      if (userSearch.trim().length < 2) return [];
      const { data, error } = await supabase
        .from('profiles_public')
        .select('id, name, username, avatar_url')
        .or(`name.ilike.%${userSearch.trim()}%,username.ilike.%${userSearch.trim()}%`)
        .limit(10);
      if (error) throw error;
      return (data || []) as SelectedUser[];
    },
    enabled: userSearch.trim().length >= 2 && targetMode === 'users',
  });

  const filteredResults = searchResults.filter(
    (u) => !selectedUsers.some((s) => s.id === u.id)
  );

  // Fetch history
  const { data: notifications = [], isLoading: loadingHistory, refetch } = useQuery({
    queryKey: ['admin-global-notifications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .or('todos.eq.true,target_info.neq.null')
        .order('created_at', { ascending: false })
        .limit(30);
      if (error) throw error;
      return data;
    },
  });

  // Send notification mutation
  const sendMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('send_targeted_notification', {
        p_title: title.trim(),
        p_message: message.trim(),
        p_type: type,
        p_action_url: url.trim() || null,
        p_mode: targetMode,
        p_cities: targetMode === 'city' ? selectedCities : null,
        p_user_ids: targetMode === 'users' ? selectedUsers.map((u) => u.id) : null,
      });
      if (error) throw error;
      return data as number;
    },
    onSuccess: (count) => {
      const targetLabel = targetMode === 'all' ? 'todos os usuários' : targetMode === 'city' ? `usuários de ${selectedCities.join(', ')}` : `${selectedUsers.length} usuário(s)`;
      showSuccess('Notificação enviada!', `Enviada para ${targetLabel} (${count} notificação(ões)).`);
      setTitle('');
      setMessage('');
      setUrl('');
      setType('info');
      setTargetMode('all');
      setSelectedCities([]);
      setSelectedUsers([]);
      setUserSearch('');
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

  const getTargetBadge = (notif: any) => {
    const info = notif.target_info as any;
    if (!info) {
      if (notif.todos) return <Badge variant="secondary" className="text-xs">Todos</Badge>;
      return null;
    }
    if (info.mode === 'all') return <Badge variant="secondary" className="text-xs">Todos</Badge>;
    if (info.mode === 'city') {
      const cities = (info.cities as string[]) || [];
      return <Badge variant="outline" className="text-xs"><MapPin className="h-3 w-3 mr-1" />{cities.join(', ')}</Badge>;
    }
    if (info.mode === 'users') {
      return <Badge variant="outline" className="text-xs"><User className="h-3 w-3 mr-1" />{info.user_count || '?'} usuário(s)</Badge>;
    }
    return null;
  };

  const confirmDescription = targetMode === 'all'
    ? 'Esta notificação será visível para todos os usuários do site.'
    : targetMode === 'city'
      ? `Esta notificação será enviada para todos os usuários de: ${selectedCities.join(', ')}.`
      : `Esta notificação será enviada para ${selectedUsers.length} usuário(s) selecionado(s).`;

  return (
    <div className="space-y-6 mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5 text-primary" />
              Enviar Notificação
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Target Mode */}
            <div className="space-y-2">
              <Label>Público-alvo</Label>
              <Select value={targetMode} onValueChange={(v) => setTargetMode(v as TargetMode)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(targetModeConfig).map(([key, cfg]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        {cfg.icon}
                        {cfg.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{targetModeConfig[targetMode].description}</p>
            </div>

            {/* City selector */}
            {targetMode === 'city' && (
              <CityMultiSelect
                value={selectedCities}
                onChange={setSelectedCities}
                label="Cidades alvo"
              />
            )}

            {/* User search */}
            {targetMode === 'users' && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-primary" />
                  Buscar usuários
                </Label>
                <div className="relative">
                  <Input
                    placeholder="Nome ou username..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                  {searchingUsers && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>

                {/* Search results dropdown */}
                {filteredResults.length > 0 && userSearch.trim().length >= 2 && (
                  <div className="border rounded-xl bg-popover shadow-md max-h-48 overflow-y-auto">
                    {filteredResults.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          setSelectedUsers((prev) => [...prev, user]);
                          setUserSearch('');
                        }}
                        className="flex items-center gap-3 w-full px-3 py-2.5 text-sm hover:bg-accent transition-colors text-left"
                      >
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={user.avatar_url || ''} />
                          <AvatarFallback className="text-xs">{user.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{user.name}</p>
                          {user.username && <p className="text-xs text-muted-foreground">@{user.username}</p>}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Selected users chips */}
                {selectedUsers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedUsers.map((user) => (
                      <Badge key={user.id} variant="secondary" className="flex items-center gap-1.5 pr-1">
                        <Avatar className="h-4 w-4">
                          <AvatarImage src={user.avatar_url || ''} />
                          <AvatarFallback className="text-[8px]">{user.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs">{user.name}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedUsers((prev) => prev.filter((u) => u.id !== user.id))}
                          className="ml-0.5 p-0.5 rounded-full hover:bg-muted-foreground/20"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="push-title">Título *</Label>
              <Input
                id="push-title"
                placeholder="Ex: Nova notícia publicada!"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, MAX_TITLE))}
                maxLength={MAX_TITLE}
              />
              <p className="text-xs text-muted-foreground text-right">{title.length}/{MAX_TITLE}</p>
            </div>

            {/* Message */}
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
              <p className="text-xs text-muted-foreground text-right">{message.length}/{MAX_MESSAGE}</p>
            </div>

            {/* Type */}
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

            {/* URL */}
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

            {/* Send button */}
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
                  <AlertDialogDescription>{confirmDescription} Deseja continuar?</AlertDialogDescription>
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
                <img src="/pwa-192x192.png" alt="App icon" className="w-10 h-10 rounded-lg flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-xs text-muted-foreground">Divulga Caratinga • agora</p>
                    <span className={`w-2 h-2 rounded-full ${typeConfig[type].color}`} />
                  </div>
                  <p className="font-semibold text-sm truncate">{title || 'Título da notificação'}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">{message || 'Mensagem da notificação aparece aqui...'}</p>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              {targetModeConfig[targetMode].icon}
              <p className="text-xs text-muted-foreground">
                {targetMode === 'all' && 'Todos os usuários'}
                {targetMode === 'city' && (selectedCities.length > 0 ? `Usuários de: ${selectedCities.join(', ')}` : 'Selecione uma cidade')}
                {targetMode === 'users' && (selectedUsers.length > 0 ? `${selectedUsers.length} usuário(s) selecionado(s)` : 'Selecione os usuários')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bell className="h-5 w-5 text-primary" />
            Histórico de Notificações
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
            <p className="text-center text-muted-foreground py-8">Nenhuma notificação enviada ainda.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div key={notif.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-semibold text-sm truncate">{notif.title}</p>
                        <Badge variant="outline" className="text-xs capitalize">
                          {typeConfig[notif.type as NotificationType]?.label || notif.type}
                        </Badge>
                        {getTargetBadge(notif)}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{notif.message}</p>
                      {notif.action_url && <p className="text-xs text-primary mt-1 truncate">{notif.action_url}</p>}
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
                          <AlertDialogDescription>Esta notificação será removida.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMutation.mutate(notif.id)}>Remover</AlertDialogAction>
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
