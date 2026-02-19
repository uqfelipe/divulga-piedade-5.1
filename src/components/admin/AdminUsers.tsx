import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Search, Ban, CheckCircle, Eye, Newspaper, CalendarIcon, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import ImageLightbox from '@/components/common/ImageLightbox';
import ElegantAlert from '@/components/common/ElegantAlert';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';


interface UserProfile {
  id: string;
  name: string;
  email: string | null;
  avatar_url: string | null;
  username: string | null;
  is_banned: boolean | null;
  is_verified: boolean | null;
  verified_expires_at: string | null;
  funcao_user: string | null;
  created_at: string | null;
}


type UserFilter = 'all' | 'banned' | 'verified' | 'jornalista';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [userFilter, setUserFilter] = useState<UserFilter>('all');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [verifiedDatePickerOpen, setVerifiedDatePickerOpen] = useState<string | null>(null);
  const [verifiedSelectedDate, setVerifiedSelectedDate] = useState<Date | undefined>(undefined);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserProfile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('id, name, email, avatar_url, username, is_banned, is_verified, verified_expires_at, funcao_user, created_at').order('created_at', { ascending: false }).limit(100);

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,username.ilike.%${search}%`);
    }
    if (userFilter === 'banned') query = query.eq('is_banned', true);
    if (userFilter === 'verified') query = query.eq('is_verified', true);
    if (userFilter === 'jornalista') query = query.eq('funcao_user', 'jornalista');
    const { data } = await query;
    setUsers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, [userFilter]);

  const handleBan = async (userId: string, ban: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_banned: ban, banned_at: ban ? new Date().toISOString() : null }).eq('id', userId);
    if (error) { toast.error('Erro ao atualizar'); return; }
    toast.success(ban ? 'Usuário banido' : 'Usuário desbanido');
    fetchUsers();
  };

  const handleVerify = async (userId: string, verify: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_verified: verify, verified_at: verify ? new Date().toISOString() : null }).eq('id', userId);
    if (error) { toast.error('Erro ao atualizar'); return; }
    toast.success(verify ? 'Usuário verificado' : 'Verificação removida');
    fetchUsers();
  };

  const handleFuncao = async (userId: string, funcao: string | null) => {
    const { error } = await supabase.from('profiles').update({ funcao_user: funcao }).eq('id', userId);
    if (error) { toast.error('Erro ao atualizar'); return; }
    toast.success('Função atualizada');
    fetchUsers();
  };

  const updateVerifiedExpiration = async (userId: string) => {
    if (!verifiedSelectedDate) return;
    const endOfDay = new Date(verifiedSelectedDate);
    endOfDay.setHours(23, 59, 59, 999);
    const { error } = await supabase.from('profiles').update({
      verified_expires_at: endOfDay.toISOString(),
      is_verified: true,
      verified_at: new Date().toISOString(),
    }).eq('id', userId);
    if (error) { toast.error('Erro ao atualizar expiração'); return; }
    toast.success('Expiração do verificado atualizada!');
    setVerifiedDatePickerOpen(null);
    setVerifiedSelectedDate(undefined);
    fetchUsers();
  };

  const openLightbox = (images: string[]) => {
    setLightboxImages(images);
    setLightboxOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!deleteConfirmUser) return;
    setIsDeleting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { toast.error('Sessão expirada'); return; }

      const response = await fetch(
        `https://cdowwstpzmyyiacuwpti.supabase.co/functions/v1/admin-delete-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ targetUserId: deleteConfirmUser.id }),
        }
      );

      const result = await response.json();
      if (!response.ok) {
        toast.error(result.error || 'Erro ao deletar usuário');
        return;
      }

      setUsers(prev => prev.filter(u => u.id !== deleteConfirmUser.id));
      toast.success(`Usuário "${deleteConfirmUser.name}" deletado com sucesso`);
      setDeleteConfirmUser(null);
    } catch {
      toast.error('Erro ao deletar usuário');
    } finally {
      setIsDeleting(false);
    }
  };


  const filterButtons: { value: UserFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'banned', label: 'Banidos' },
    { value: 'verified', label: 'Verificados' },
    { value: 'jornalista', label: 'Jornalistas' },
  ];

  return (
    <div className="mt-4 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar por nome, email ou username..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchUsers()} />
        </div>
        <Button onClick={fetchUsers}>Buscar</Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filterButtons.map(f => (
          <Button
            key={f.value}
            variant={userFilter === f.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setUserFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuário</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Função</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : users.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Nenhum usuário encontrado</TableCell></TableRow>
            ) : users.map(user => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar 
                      className="h-8 w-8 cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => user.avatar_url && openLightbox([user.avatar_url])}
                    >
                      <AvatarImage src={user.avatar_url || ''} />
                      <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap items-center">
                    {user.is_banned && <Badge variant="destructive" className="text-xs">Banido</Badge>}
                    {user.is_verified && (
                      <div className="flex items-center gap-1">
                        <Badge className="text-xs bg-primary text-primary-foreground">Verificado</Badge>
                        {user.verified_expires_at && (
                          <span className={`text-xs ${new Date(user.verified_expires_at) < new Date() ? 'text-destructive' : 'text-muted-foreground'}`}>
                            até {new Date(user.verified_expires_at).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm">{user.funcao_user || 'Usuário'}</span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap">
                    <Button variant="ghost" size="icon" title="Ver perfil" onClick={() => navigate(`/user/${user.id}`)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" title={user.is_banned ? 'Desbanir' : 'Banir'} onClick={() => handleBan(user.id, !user.is_banned)}>
                      <Ban className={`h-4 w-4 ${user.is_banned ? 'text-destructive' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="icon" title={user.is_verified ? 'Remover verificação' : 'Verificar'} onClick={() => handleVerify(user.id, !user.is_verified)}>
                      <CheckCircle className={`h-4 w-4 ${user.is_verified ? 'text-primary' : ''}`} />
                    </Button>
                    <Popover
                      open={verifiedDatePickerOpen === user.id}
                      onOpenChange={(open) => {
                        if (open) {
                          setVerifiedDatePickerOpen(user.id);
                          setVerifiedSelectedDate(user.verified_expires_at ? new Date(user.verified_expires_at) : undefined);
                        } else {
                          setVerifiedDatePickerOpen(null);
                          setVerifiedSelectedDate(undefined);
                        }
                      }}
                    >
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" title="Alterar expiração do verificado">
                          <CalendarIcon className={`h-4 w-4 ${user.verified_expires_at ? 'text-primary' : ''}`} />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <div className="p-3 border-b">
                          <p className="text-sm font-medium">Expiração do Verificado</p>
                          <p className="text-xs text-muted-foreground">{user.name}</p>
                        </div>
                        <Calendar
                          mode="single"
                          selected={verifiedSelectedDate}
                          onSelect={setVerifiedSelectedDate}
                          initialFocus
                          locale={ptBR}
                          className={cn("p-3 pointer-events-auto")}
                        />
                        <div className="flex gap-2 p-3 pt-0 border-t">
                          <Button size="sm" className="flex-1" disabled={!verifiedSelectedDate} onClick={() => updateVerifiedExpiration(user.id)}>
                            Salvar
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => { setVerifiedDatePickerOpen(null); setVerifiedSelectedDate(undefined); }}>
                            Cancelar
                          </Button>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <Button variant="ghost" size="icon" title={user.funcao_user === 'jornalista' ? 'Remover jornalista' : 'Tornar jornalista'} onClick={() => handleFuncao(user.id, user.funcao_user === 'jornalista' ? null : 'jornalista')}>
                      <Newspaper className={`h-4 w-4 ${user.funcao_user === 'jornalista' ? 'text-purple-500' : ''}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Deletar usuário permanentemente"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => setDeleteConfirmUser(user)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ImageLightbox
        images={lightboxImages}
        initialIndex={0}
        alt="Foto do usuário"
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />

      <ElegantAlert
        isOpen={!!deleteConfirmUser}
        onClose={() => !isDeleting && setDeleteConfirmUser(null)}
        onConfirm={handleDeleteUser}
        type="error"
        title="Deletar usuário"
        message={`Tem certeza que deseja deletar "${deleteConfirmUser?.name}" permanentemente? Todos os dados, publicações, avaliações e histórico serão removidos. Esta ação é irreversível.`}
        confirmText="Deletar permanentemente"
        cancelText="Cancelar"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default AdminUsers;
