import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Trash2, Pencil, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

const AdminNews: React.FC = () => {
  const [news, setNews] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchNews = async () => {
    setLoading(true);
    let query = supabase.from('news').select('*').order('created_at', { ascending: false }).limit(100);
    if (search) query = query.ilike('title', `%${search}%`);
    const { data } = await query;
    setNews(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchNews(); }, []);

  const toggleActive = async (id: string, active: boolean) => {
    const { error } = await supabase.from('news').update({ is_active: active }).eq('id', id);
    if (error) {
      toast.error('Erro ao alterar status: ' + error.message);
      return;
    }
    toast.success(active ? 'Notícia ativada' : 'Notícia ocultada');
    fetchNews();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir esta notícia?')) return;
    const { error } = await supabase.from('news').delete().eq('id', id);
    if (error) {
      toast.error('Erro ao excluir: ' + error.message);
      return;
    }
    toast.success('Notícia excluída');
    fetchNews();
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar notícia..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchNews()} />
        </div>
        <Button onClick={fetchNews}>Buscar</Button>
        <Button onClick={() => navigate('/create-news')}>Criar</Button>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : news.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Nenhuma notícia</TableCell></TableRow>
            ) : news.map(n => (
              <TableRow key={n.id}>
                <TableCell className="font-medium text-sm max-w-[250px] truncate">{n.title}</TableCell>
                <TableCell className="text-sm">{format(new Date(n.created_at), 'dd/MM/yyyy')}</TableCell>
                <TableCell>
                  <Badge variant={n.is_active ? 'default' : 'secondary'} className="text-xs">
                    {n.is_active ? 'Ativa' : 'Oculta'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/edit-news/${n.id}`)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => toggleActive(n.id, !n.is_active)}>
                      {n.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(n.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminNews;
