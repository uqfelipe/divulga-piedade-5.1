import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Ban, CheckCircle, Eye, Shield, Newspaper } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import ImageLightbox from '@/components/common/ImageLightbox';

interface UserProfile {
  id: string;
  name: string;
  email: string | null;
  avatar_url: string | null;
  username: string | null;
  is_banned: boolean | null;
  is_verified: boolean | null;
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
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('id, name, email, avatar_url, username, is_banned, is_verified, funcao_user, created_at').order('created_at', { ascending: false }).limit(100);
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

  const openLightbox = (images: string[]) => {
    setLightboxImages(images);
    setLightboxOpen(true);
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
                  <div className="flex gap-1 flex-wrap">
                    {user.is_banned && <Badge variant="destructive" className="text-xs">Banido</Badge>}
                    {user.is_verified && <Badge className="text-xs bg-blue-500">Verificado</Badge>}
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
                      <CheckCircle className={`h-4 w-4 ${user.is_verified ? 'text-blue-500' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="icon" title={user.funcao_user === 'jornalista' ? 'Remover jornalista' : 'Tornar jornalista'} onClick={() => handleFuncao(user.id, user.funcao_user === 'jornalista' ? null : 'jornalista')}>
                      <Newspaper className={`h-4 w-4 ${user.funcao_user === 'jornalista' ? 'text-purple-500' : ''}`} />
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
    </div>
  );
};

export default AdminUsers;
