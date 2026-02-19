import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import LoadingScreen from '@/components/common/LoadingScreen';
import { Navigate } from 'react-router-dom';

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

const AdminDriverForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { isAdmin, isLoading: roleLoading } = useUserRole();
  const isEditing = !!id;

  const [form, setForm] = useState<DriverForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [loadingDriver, setLoadingDriver] = useState(false);

  useEffect(() => {
    if (isEditing && id) {
      setLoadingDriver(true);
      supabase.from('drivers').select('*').eq('id', parseInt(id)).single()
        .then(({ data, error }) => {
          if (error || !data) {
            toast.error('Motorista não encontrado');
            navigate('/admin');
            return;
          }
          setForm({
            id: data.id, name: data.name || '', whatsapp: data.whatsapp || '', phone: data.phone || '',
            vehicle_type: data.vehicle_type || 'car', vehicle_brand: data.vehicle_brand || '',
            vehicle_model: data.vehicle_model || '', vehicle_color: data.vehicle_color || '',
            vehicle_plate: data.vehicle_plate || '', vehicle_year: data.vehicle_year,
            avatar_url: data.avatar_url || '', bio: data.bio || '', street: data.street || '',
            neighborhood: data.neighborhood || '', city: data.city || '', available: data.available ?? true,
            expirado: data.expirado || '',
          });
          setLoadingDriver(false);
        });
    }
  }, [id, isEditing, navigate]);

  if (roleLoading) return <LoadingScreen />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const updateField = (field: keyof DriverForm, value: any) => setForm(prev => ({ ...prev, [field]: value }));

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

    if (isEditing && form.id) {
      const { error } = await supabase.from('drivers').update(payload).eq('id', form.id);
      if (error) { toast.error('Erro ao atualizar: ' + error.message); setSaving(false); return; }
      toast.success('Motorista atualizado');
    } else {
      const { data: maxData } = await supabase.from('drivers').select('id').order('id', { ascending: false }).limit(1);
      const nextId = (maxData && maxData.length > 0 ? maxData[0].id : 0) + 1;
      payload.id = nextId;
      const { error } = await supabase.from('drivers').insert(payload);
      if (error) { toast.error('Erro ao criar: ' + error.message); setSaving(false); return; }
      toast.success('Motorista adicionado');
    }
    setSaving(false);
    navigate('/admin');
  };

  if (loadingDriver) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background border-b">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">{isEditing ? 'Editar Motorista' : 'Adicionar Motorista'}</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <div>
          <Label>Nome *</Label>
          <Input value={form.name} onChange={e => updateField('name', e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={e => updateField('whatsapp', e.target.value)} /></div>
          <div><Label>Telefone</Label><Input value={form.phone} onChange={e => updateField('phone', e.target.value)} /></div>
        </div>

        <div>
          <Label>Tipo de Veículo</Label>
          <Select value={form.vehicle_type} onValueChange={v => updateField('vehicle_type', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="car">Carro</SelectItem>
              <SelectItem value="motorcycle">Moto</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><Label>Marca</Label><Input value={form.vehicle_brand} onChange={e => updateField('vehicle_brand', e.target.value)} /></div>
          <div><Label>Modelo</Label><Input value={form.vehicle_model} onChange={e => updateField('vehicle_model', e.target.value)} /></div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div><Label>Cor</Label><Input value={form.vehicle_color} onChange={e => updateField('vehicle_color', e.target.value)} /></div>
          <div><Label>Placa</Label><Input value={form.vehicle_plate} onChange={e => updateField('vehicle_plate', e.target.value)} /></div>
          <div><Label>Ano</Label><Input type="number" value={form.vehicle_year || ''} onChange={e => updateField('vehicle_year', e.target.value ? parseInt(e.target.value) : null)} /></div>
        </div>

        <div><Label>URL do Avatar</Label><Input value={form.avatar_url} onChange={e => updateField('avatar_url', e.target.value)} /></div>

        <div><Label>Bio</Label><Textarea value={form.bio} onChange={e => updateField('bio', e.target.value)} rows={3} /></div>

        <div className="grid grid-cols-3 gap-4">
          <div><Label>Rua</Label><Input value={form.street} onChange={e => updateField('street', e.target.value)} /></div>
          <div><Label>Bairro</Label><Input value={form.neighborhood} onChange={e => updateField('neighborhood', e.target.value)} /></div>
          <div><Label>Cidade</Label><Input value={form.city} onChange={e => updateField('city', e.target.value)} /></div>
        </div>

        <div><Label>Data de Expiração</Label><Input value={form.expirado} onChange={e => updateField('expirado', e.target.value)} placeholder="ex: 2025-12-31" /></div>

        <div className="flex items-center gap-2">
          <Switch checked={form.available} onCheckedChange={v => updateField('available', v)} />
          <Label>Disponível</Label>
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full" size="lg">
          {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Salvando...</> : <><Save className="h-4 w-4 mr-2" />{isEditing ? 'Salvar Alterações' : 'Adicionar Motorista'}</>}
        </Button>
      </div>
    </div>
  );
};

export default AdminDriverForm;
