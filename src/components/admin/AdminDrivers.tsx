import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';

const AdminDrivers: React.FC = () => {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchDrivers = async () => {
    setLoading(true);
    let query = supabase.from('drivers').select('*').order('name');
    if (search) query = query.ilike('name', `%${search}%`);
    const { data } = await query;
    setDrivers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchDrivers(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este motorista?')) return;
    const { error } = await supabase.from('drivers').delete().eq('id', id);
    if (error) { toast.error('Erro ao excluir'); return; }
    toast.success('Motorista excluído');
    fetchDrivers();
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar motorista..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchDrivers()} />
        </div>
        <Button onClick={fetchDrivers} variant="outline">Buscar</Button>
        <Button onClick={() => navigate('/admin/drivers/new')}><Plus className="h-4 w-4 mr-1" /> Adicionar</Button>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Motorista</TableHead>
              <TableHead>Veículo</TableHead>
              <TableHead>WhatsApp</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : drivers.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Nenhum motorista</TableCell></TableRow>
            ) : drivers.map(d => (
              <TableRow key={d.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8"><AvatarImage src={d.avatar_url || ''} /><AvatarFallback>{d.name?.charAt(0)}</AvatarFallback></Avatar>
                    <span className="font-medium text-sm">{d.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{d.vehicle_brand} {d.vehicle_model} ({d.vehicle_type === 'motorcycle' ? 'Moto' : 'Carro'})</TableCell>
                <TableCell className="text-sm">{d.whatsapp}</TableCell>
                <TableCell className="text-sm">{d.available ? '🟢 Disponível' : '🔴 Indisponível'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/admin/drivers/edit/${d.id}`)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(d.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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

export default AdminDrivers;
