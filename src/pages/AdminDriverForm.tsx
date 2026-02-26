import React, { useEffect, useState, useRef } from 'react';
import { parseCityFromDb } from '@/utils/cityHelpers';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft, Save, Loader2, Camera, Car, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import LoadingScreen from '@/components/common/LoadingScreen';
import { Navigate } from 'react-router-dom';
import { uploadImagem } from '@/services/uploadImage';

interface DriverForm {
  id?: number;
  name: string;
  whatsapp: string;
  phone: string;
  acesso_email: string;
  vehicle_type: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_color: string;
  vehicle_plate: string;
  vehicle_year: number | null;
  avatar_url: string;
  vehicle_photo: string;
  cover_image: string;
  bio: string;
  street: string;
  neighborhood: string;
  city: string[];
  available: boolean;
  expirado: string;
}

const emptyForm: DriverForm = {
  name: '', whatsapp: '', phone: '', acesso_email: '', vehicle_type: 'car', vehicle_brand: '', vehicle_model: '',
  vehicle_color: '', vehicle_plate: '', vehicle_year: null, avatar_url: '', vehicle_photo: '', cover_image: '',
  bio: '', street: '', neighborhood: '', city: [], available: true, expirado: '',
};

type UploadField = 'avatar_url' | 'vehicle_photo' | 'cover_image';

const AdminDriverForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { isAdmin, isLoading: roleLoading } = useUserRole();
  const isEditing = !!id;

  const [form, setForm] = useState<DriverForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [loadingDriver, setLoadingDriver] = useState(false);
  const [uploading, setUploading] = useState<Record<UploadField, boolean>>({
    avatar_url: false, vehicle_photo: false, cover_image: false,
  });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const vehicleInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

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
            acesso_email: data.acesso_email || '',
            vehicle_type: data.vehicle_type || 'car', vehicle_brand: data.vehicle_brand || '',
            vehicle_model: data.vehicle_model || '', vehicle_color: data.vehicle_color || '',
            vehicle_plate: data.vehicle_plate || '', vehicle_year: data.vehicle_year,
            avatar_url: data.avatar_url || '', vehicle_photo: data.vehicle_photo || '',
            cover_image: (data as any).cover_image || '',
            bio: data.bio || '', street: data.street || '',
            neighborhood: data.neighborhood || '', city: parseCityFromDb(data.city), available: data.available ?? true,
            expirado: data.expirado || '',
          });
          setLoadingDriver(false);
        });
    }
  }, [id, isEditing, navigate]);

  if (roleLoading) return <LoadingScreen />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const updateField = (field: keyof DriverForm, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const handleImageUpload = async (file: File, field: UploadField, preset: 'avatar' | 'post' | 'cover') => {
    setUploading(prev => ({ ...prev, [field]: true }));
    try {
      const { url } = await uploadImagem(file, 'driver-documents', 'drivers', preset);
      if (url) {
        updateField(field, url);
        toast.success('Imagem enviada com sucesso');
      }
    } catch {
      toast.error('Erro ao enviar imagem');
    } finally {
      setUploading(prev => ({ ...prev, [field]: false }));
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: UploadField, preset: 'avatar' | 'post' | 'cover') => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file, field, preset);
    e.target.value = '';
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Nome é obrigatório'); return; }
    setSaving(true);
    const payload: any = {
      name: form.name, whatsapp: form.whatsapp || null, phone: form.phone || null,
      acesso_email: form.acesso_email || null,
      vehicle_type: form.vehicle_type, vehicle_brand: form.vehicle_brand || null,
      vehicle_model: form.vehicle_model || null, vehicle_color: form.vehicle_color || null,
      vehicle_plate: form.vehicle_plate || null, vehicle_year: form.vehicle_year || null,
      avatar_url: form.avatar_url || null, vehicle_photo: form.vehicle_photo || null,
      cover_image: form.cover_image || null,
      bio: form.bio || null, street: form.street || null,
      neighborhood: form.neighborhood || null, city: form.city.length > 0 ? form.city : null, available: form.available,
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

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Banner / Capa */}
        <div>
          <Label className="mb-2 block">Banner / Capa</Label>
          <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={e => onFileChange(e, 'cover_image', 'cover')} />
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            className="relative w-full h-36 rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors overflow-hidden flex items-center justify-center bg-muted/30"
            disabled={uploading.cover_image}
          >
            {form.cover_image ? (
              <img src={form.cover_image} alt="Banner" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1 text-muted-foreground">
                <ImageIcon className="h-8 w-8" />
                <span className="text-xs">Adicionar banner</span>
              </div>
            )}
            {uploading.cover_image && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
          </button>
        </div>

        {/* Foto de Perfil */}
        <div>
          <Label className="mb-2 block">Foto de Perfil</Label>
          <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={e => onFileChange(e, 'avatar_url', 'avatar')} />
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            className="relative w-28 h-28 rounded-full border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors overflow-hidden flex items-center justify-center bg-muted/30"
            disabled={uploading.avatar_url}
          >
            {form.avatar_url ? (
              <img src={form.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1 text-muted-foreground">
                <Camera className="h-6 w-6" />
                <span className="text-[10px]">Foto</span>
              </div>
            )}
            {uploading.avatar_url && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            )}
          </button>
        </div>

        {/* Foto do Veículo */}
        <div>
          <Label className="mb-2 block">Foto do Veículo</Label>
          <input ref={vehicleInputRef} type="file" accept="image/*" className="hidden" onChange={e => onFileChange(e, 'vehicle_photo', 'post')} />
          <button
            type="button"
            onClick={() => vehicleInputRef.current?.click()}
            className="relative w-full h-44 rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors overflow-hidden flex items-center justify-center bg-muted/30"
            disabled={uploading.vehicle_photo}
          >
            {form.vehicle_photo ? (
              <img src={form.vehicle_photo} alt="Veículo" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1 text-muted-foreground">
                <Car className="h-8 w-8" />
                <span className="text-xs">Adicionar foto do veículo</span>
              </div>
            )}
            {uploading.vehicle_photo && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
          </button>
        </div>

        <div>
          <Label>Nome *</Label>
          <Input value={form.name} onChange={e => updateField('name', e.target.value)} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={e => updateField('whatsapp', e.target.value)} /></div>
          <div><Label>Telefone</Label><Input value={form.phone} onChange={e => updateField('phone', e.target.value)} /></div>
          <div><Label>Email</Label><Input type="email" value={form.acesso_email} onChange={e => updateField('acesso_email', e.target.value)} /></div>
        </div>

        <div>
          <Label>Tipo de Veículo</Label>
          <Select value={form.vehicle_type} onValueChange={v => updateField('vehicle_type', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="car">Carro</SelectItem>
              <SelectItem value="motorcycle">Moto</SelectItem>
              <SelectItem value="truck">Caminhão</SelectItem>
              <SelectItem value="van">Van</SelectItem>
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

        <div><Label>Bio</Label><Textarea value={form.bio} onChange={e => updateField('bio', e.target.value)} rows={3} /></div>

        <div className="grid grid-cols-3 gap-4">
          <div><Label>Rua</Label><Input value={form.street} onChange={e => updateField('street', e.target.value)} /></div>
          <div><Label>Bairro</Label><Input value={form.neighborhood} onChange={e => updateField('neighborhood', e.target.value)} /></div>
          <div><Label>Cidade</Label><Input value={form.city.join(', ')} onChange={e => updateField('city', e.target.value.split(',').map(c => c.trim()).filter(Boolean))} /></div>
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
