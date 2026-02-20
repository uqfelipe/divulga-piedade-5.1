import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, Loader2, Camera, Car, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import LoadingScreen from '@/components/common/LoadingScreen';
import { uploadImageToSupabase } from '@/utils/imageUpload';

interface DriverForm {
  name: string;
  whatsapp: string;
  phone: string;
  vehicle_type: string;
  vehicle_brand: string;
  vehicle_model: string;
  vehicle_color: string;
  vehicle_year: number | null;
  avatar_url: string;
  vehicle_photo: string;
  cover_image: string;
  bio: string;
  neighborhood: string;
  city: string;
}

type UploadField = 'avatar_url' | 'vehicle_photo' | 'cover_image';

const DriverEditProfile: React.FC = () => {
  const navigate = useNavigate();
  const { driverId } = useParams<{ driverId: string }>();
  const { user } = useAuth();

  const [form, setForm] = useState<DriverForm>({
    name: '', whatsapp: '', phone: '', vehicle_type: 'car', vehicle_brand: '',
    vehicle_model: '', vehicle_color: '', vehicle_year: null,
    avatar_url: '', vehicle_photo: '', cover_image: '', bio: '', neighborhood: '', city: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  const [driverUserId, setDriverUserId] = useState<string | null>(null);
  const [uploading, setUploading] = useState<Record<UploadField, boolean>>({
    avatar_url: false, vehicle_photo: false, cover_image: false,
  });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const vehicleInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!driverId || !user) return;

    const fetchDriver = async () => {
      const { data, error } = await supabase
        .from('drivers')
        .select('*')
        .eq('id', parseInt(driverId))
        .single();

      if (error || !data) {
        toast.error('Motorista não encontrado');
        navigate(`/driver/${driverId}`);
        return;
      }

      // Verificar se é dono: user_id vinculado ou email correspondente
      let owner = false;
      if (data.user_id && data.user_id === user.id) {
        owner = true;
      } else if (data.acesso_email && user.email) {
        owner = data.acesso_email.toLowerCase().trim() === user.email.toLowerCase().trim();
      }

      setDriverUserId(data.user_id);
      setIsOwner(owner);

      if (owner) {
        setForm({
          name: data.name || '',
          whatsapp: data.whatsapp || '',
          phone: data.phone || '',
          vehicle_type: data.vehicle_type || 'car',
          vehicle_brand: data.vehicle_brand || '',
          vehicle_model: data.vehicle_model || '',
          vehicle_color: data.vehicle_color || '',
          vehicle_year: data.vehicle_year || null,
          avatar_url: data.avatar_url || '',
          vehicle_photo: data.vehicle_photo || '',
          cover_image: (data as any).cover_image || '',
          bio: data.bio || '',
          neighborhood: data.neighborhood || '',
          city: data.city || '',
        });
      }
      setLoading(false);
    };

    fetchDriver();
  }, [driverId, user, navigate]);

  if (!user) return <Navigate to="/login" replace />;
  if (loading) return <LoadingScreen />;
  if (isOwner === false) return <Navigate to={`/driver/${driverId}`} replace />;

  const updateField = (field: keyof DriverForm, value: any) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleImageUpload = async (file: File, field: UploadField, preset: 'avatar' | 'post' | 'cover') => {
    setUploading(prev => ({ ...prev, [field]: true }));
    try {
      const url = await uploadImageToSupabase(file, 'driver-documents', 'drivers', preset);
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

    // Motoristas via acesso_email sem user_id vinculado não conseguem salvar pela RLS
    if (!driverUserId) {
      toast.error('Seu perfil não está vinculado a uma conta de usuário. Entre em contato com o administrador para editar seus dados.');
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('drivers')
      .update({
        name: form.name,
        whatsapp: form.whatsapp || null,
        phone: form.phone || null,
        vehicle_type: form.vehicle_type,
        vehicle_brand: form.vehicle_brand || null,
        vehicle_model: form.vehicle_model || null,
        vehicle_color: form.vehicle_color || null,
        vehicle_year: form.vehicle_year || null,
        avatar_url: form.avatar_url || null,
        vehicle_photo: form.vehicle_photo || null,
        cover_image: form.cover_image || null,
        bio: form.bio || null,
        neighborhood: form.neighborhood || null,
        city: form.city || null,
      })
      .eq('id', parseInt(driverId!));

    if (error) {
      toast.error('Erro ao salvar: ' + error.message);
    } else {
      toast.success('Perfil atualizado com sucesso!');
      navigate(`/driver/${driverId}`);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/driver/${driverId}`)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">Editar meu perfil</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Aviso para usuários sem user_id */}
        {!driverUserId && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-700 dark:text-yellow-400">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="text-sm">Seu perfil não está vinculado a uma conta de usuário. Para salvar alterações, entre em contato com o administrador.</p>
          </div>
        )}

        {/* Banner / Capa */}
        <div>
          <Label className="mb-2 block font-medium">Banner / Capa</Label>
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
                <span className="text-xs">Clique para adicionar banner</span>
              </div>
            )}
            {uploading.cover_image && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
            {form.cover_image && (
              <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-md">
                Clique para trocar
              </div>
            )}
          </button>
        </div>

        {/* Foto de Perfil */}
        <div>
          <Label className="mb-2 block font-medium">Foto de Perfil</Label>
          <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={e => onFileChange(e, 'avatar_url', 'avatar')} />
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="relative w-24 h-24 rounded-full border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors overflow-hidden flex items-center justify-center bg-muted/30 shrink-0"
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
            <p className="text-sm text-muted-foreground">Clique na foto para alterar sua foto de perfil</p>
          </div>
        </div>

        {/* Foto do Veículo */}
        <div>
          <Label className="mb-2 block font-medium">Foto do Veículo</Label>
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
                <span className="text-xs">Clique para adicionar foto do veículo</span>
              </div>
            )}
            {uploading.vehicle_photo && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
            {form.vehicle_photo && (
              <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-md">
                Clique para trocar
              </div>
            )}
          </button>
        </div>

        {/* Separador */}
        <div className="border-t pt-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Informações Pessoais</h2>
        </div>

        <div>
          <Label htmlFor="name">Nome *</Label>
          <Input id="name" value={form.name} onChange={e => updateField('name', e.target.value)} className="mt-1" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input id="whatsapp" value={form.whatsapp} onChange={e => updateField('whatsapp', e.target.value)} placeholder="(11) 99999-9999" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="phone">Telefone</Label>
            <Input id="phone" value={form.phone} onChange={e => updateField('phone', e.target.value)} placeholder="(11) 99999-9999" className="mt-1" />
          </div>
        </div>

        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" value={form.bio} onChange={e => updateField('bio', e.target.value)} rows={3} placeholder="Conte um pouco sobre você..." className="mt-1" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="neighborhood">Bairro</Label>
            <Input id="neighborhood" value={form.neighborhood} onChange={e => updateField('neighborhood', e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="city">Cidade</Label>
            <Input id="city" value={form.city} onChange={e => updateField('city', e.target.value)} className="mt-1" />
          </div>
        </div>

        {/* Separador */}
        <div className="border-t pt-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Informações do Veículo</h2>
        </div>

        <div>
          <Label>Tipo de Veículo</Label>
          <Select value={form.vehicle_type} onValueChange={v => updateField('vehicle_type', v)}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="car">Carro</SelectItem>
              <SelectItem value="motorcycle">Moto</SelectItem>
              <SelectItem value="truck">Caminhão</SelectItem>
              <SelectItem value="van">Van</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="vehicle_brand">Marca</Label>
            <Input id="vehicle_brand" value={form.vehicle_brand} onChange={e => updateField('vehicle_brand', e.target.value)} placeholder="ex: Toyota" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="vehicle_model">Modelo</Label>
            <Input id="vehicle_model" value={form.vehicle_model} onChange={e => updateField('vehicle_model', e.target.value)} placeholder="ex: Corolla" className="mt-1" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="vehicle_color">Cor</Label>
            <Input id="vehicle_color" value={form.vehicle_color} onChange={e => updateField('vehicle_color', e.target.value)} placeholder="ex: Prata" className="mt-1" />
          </div>
          <div>
            <Label htmlFor="vehicle_year">Ano</Label>
            <Input
              id="vehicle_year"
              type="number"
              value={form.vehicle_year || ''}
              onChange={e => updateField('vehicle_year', e.target.value ? parseInt(e.target.value) : null)}
              placeholder="ex: 2020"
              className="mt-1"
            />
          </div>
        </div>

        {/* Botão Salvar */}
        <div className="pb-8">
          <Button
            onClick={handleSave}
            disabled={saving || !driverUserId}
            className="w-full"
            size="lg"
          >
            {saving ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Salvando...</>
            ) : (
              <><Save className="h-4 w-4 mr-2" />Salvar Alterações</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DriverEditProfile;
