import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';

interface DriverForm {
  id?: number;
  name: string;
  whatsapp: string;
  phone: string;
  vehicle_type: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_color: string;
  vehicle_plate: string;
  vehicle_year: number | null;
  avatar_url: string;
  bio: string;
  street: string;
  neighborhood: string;
  city: string;
  available: boolean;
  expirado: string;
}

const emptyForm: DriverForm = {
  name: '', whatsapp: '', phone: '', vehicle_type: 'car', vehicle_brand: '', vehicle_model: '',
  vehicle_color: '', vehicle_plate: '', vehicle_year: null, avatar_url: '', bio: '',
  street: '', neighborhood: '', city: '', available: true, expirado: '',
};

const AdminDrivers: React.FC = () => {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<DriverForm>(emptyForm);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchDrivers = async () => {
    setLoading(true);
    let query = supabase.from('drivers').select('*').order('name');
    if (search) query = query.ilike('name', `%${search}%`);
    const { data } = await query;
    setDrivers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchDrivers(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditing(false); setDialogOpen(true); };

  const openEdit = (driver: any) => {
    setForm({
      id: driver.id, name: driver.name || '', whatsapp: driver.whatsapp || '', phone: driver.phone || '',
      vehicle_type: driver.vehicle_type || 'car', vehicle_brand: driver.vehicle_brand || '',
      vehicle_model: driver.vehicle_model || '', vehicle_color: driver.vehicle_color || '',
      vehicle_plate: driver.vehicle_plate || '', vehicle_year: driver.vehicle_year,
      avatar_url: driver.avatar_url || '', bio: driver.bio || '', street: driver.street || '',
      neighborhood: driver.neighborhood || '', city: driver.city || '', available: driver.available ?? true,
      expirado: driver.expirado || '',
    });
    setEditing(true);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Nome é obrigatório'); return; }
    setSaving(true);
    const payload: any = {
      name: form.name, whatsapp: form.whatsapp || null, phone: form.phone || null,
      vehicle_type: form.vehicle_type, vehicle_brand: form.vehicle_brand || null,
      vehicle_model: form.vehicle_model || null, vehicle_color: form.vehicle_color || null,
      vehicle_plate: form.vehicle_plate || null, vehicle_year: form.vehicle_year || null,
      avatar_url: form.avatar_url || null, bio: form.bio || null, street: form.street || null,
      neighborhood: form.neighborhood || null, city: form.city || null, available: form.available,
      expirado: form.expirado || null,
    };

    if (editing && form.id) {
      const { error } = await supabase.from('drivers').update(payload).eq('id', form.id);
      if (error) { toast.error('Erro ao atualizar: ' + error.message); setSaving(false); return; }
      toast.success('Motorista atualizado');
    } else {
      // Get next ID
      const { data: maxData } = await supabase.from('drivers').select('id').order('id', { ascending: false }).limit(1);
      const nextId = (maxData && maxData.length > 0 ? maxData[0].id : 0) + 1;
      payload.id = nextId;
      const { error } = await supabase.from('drivers').insert(payload);
      if (error) { toast.error('Erro ao criar: ' + error.message); setSaving(false); return; }
      toast.success('Motorista adicionado');
    }
    setSaving(false);
    setDialogOpen(false);
    fetchDrivers();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este motorista?')) return;
    const { error } = await supabase.from('drivers').delete().eq('id', id);
    if (error) { toast.error('Erro ao excluir'); return; }
    toast.success('Motorista excluído');
    fetchDrivers();
  };

  const updateField = (field: keyof DriverForm, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="mt-4 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar motorista..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchDrivers()} />
        </div>
        <Button onClick={fetchDrivers} variant="outline">Buscar</Button>
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1" /> Adicionar</Button>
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
                    <Button variant="ghost" size="icon" onClick={() => openEdit(d)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(d.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Editar Motorista' : 'Adicionar Motorista'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nome *</Label><Input value={form.name} onChange={e => updateField('name', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={e => updateField('whatsapp', e.target.value)} /></div>
              <div><Label>Telefone</Label><Input value={form.phone} onChange={e => updateField('phone', e.target.value)} /></div>
            </div>
            <div><Label>Tipo de Veículo</Label>
              <Select value={form.vehicle_type} onValueChange={v => updateField('vehicle_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="car">Carro</SelectItem><SelectItem value="motorcycle">Moto</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Marca</Label><Input value={form.vehicle_brand} onChange={e => updateField('vehicle_brand', e.target.value)} /></div>
              <div><Label>Modelo</Label><Input value={form.vehicle_model} onChange={e => updateField('vehicle_model', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Cor</Label><Input value={form.vehicle_color} onChange={e => updateField('vehicle_color', e.target.value)} /></div>
              <div><Label>Placa</Label><Input value={form.vehicle_plate} onChange={e => updateField('vehicle_plate', e.target.value)} /></div>
              <div><Label>Ano</Label><Input type="number" value={form.vehicle_year || ''} onChange={e => updateField('vehicle_year', e.target.value ? parseInt(e.target.value) : null)} /></div>
            </div>
            <div><Label>URL do Avatar</Label><Input value={form.avatar_url} onChange={e => updateField('avatar_url', e.target.value)} /></div>
            <div><Label>Bio</Label><Textarea value={form.bio} onChange={e => updateField('bio', e.target.value)} rows={2} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Rua</Label><Input value={form.street} onChange={e => updateField('street', e.target.value)} /></div>
              <div><Label>Bairro</Label><Input value={form.neighborhood} onChange={e => updateField('neighborhood', e.target.value)} /></div>
              <div><Label>Cidade</Label><Input value={form.city} onChange={e => updateField('city', e.target.value)} /></div>
            </div>
            <div><Label>Data de Expiração</Label><Input value={form.expirado} onChange={e => updateField('expirado', e.target.value)} placeholder="ex: 2025-12-31" /></div>
            <div className="flex items-center gap-2">
              <Switch checked={form.available} onCheckedChange={v => updateField('available', v)} />
              <Label>Disponível</Label>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">{saving ? 'Salvando...' : editing ? 'Salvar Alterações' : 'Adicionar Motorista'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDrivers;
