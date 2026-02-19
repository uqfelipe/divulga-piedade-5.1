import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Trash2, Eye, EyeOff, CheckCircle, ImageOff } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const AdminSellItems: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    setLoading(true);
    let query = supabase.from('sell_items').select('*').order('created_at', { ascending: false }).limit(100);
    if (search) query = query.ilike('title', `%${search}%`);
    const { data } = await query;
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from('sell_items').update({ is_active: active }).eq('id', id);
    toast.success(active ? 'Anúncio ativado' : 'Anúncio ocultado');
    fetchItems();
  };

  const toggleSold = async (id: string, sold: boolean) => {
    await supabase.from('sell_items').update({ is_sold: sold }).eq('id', id);
    toast.success(sold ? 'Marcado como vendido' : 'Marcado como disponível');
    fetchItems();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este anúncio?')) return;
    await supabase.from('sell_items').delete().eq('id', id);
    toast.success('Anúncio excluído');
    fetchItems();
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar anúncio..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchItems()} />
        </div>
        <Button onClick={fetchItems}>Buscar</Button>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Foto</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Vendedor</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhum anúncio</TableCell></TableRow>
            ) : items.map(item => (
              <TableRow key={item.id}>
                <TableCell>
                  {item.images && item.images.length > 0 ? (
                    <Avatar className="h-10 w-10 rounded-md">
                      <AvatarImage src={item.images[0]} alt={item.title} className="object-cover" />
                      <AvatarFallback className="rounded-md"><ImageOff className="h-4 w-4 text-muted-foreground" /></AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                      <ImageOff className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium text-sm max-w-[200px] truncate">{item.title}</TableCell>
                <TableCell className="text-sm">{item.seller_name}</TableCell>
                <TableCell className="text-sm">{item.price ? `R$ ${Number(item.price).toFixed(2)}` : 'Grátis'}</TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap">
                    {!item.is_active && <Badge variant="secondary" className="text-xs">Oculto</Badge>}
                    {item.is_sold && <Badge className="text-xs bg-green-500">Vendido</Badge>}
                    {item.is_active && !item.is_sold && <Badge className="text-xs">Ativo</Badge>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" title={item.is_active ? 'Ocultar' : 'Mostrar'} onClick={() => toggleActive(item.id, !item.is_active)}>
                      {item.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" title={item.is_sold ? 'Marcar disponível' : 'Marcar vendido'} onClick={() => toggleSold(item.id, !item.is_sold)}>
                      <CheckCircle className={`h-4 w-4 ${item.is_sold ? 'text-green-500' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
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

export default AdminSellItems;
