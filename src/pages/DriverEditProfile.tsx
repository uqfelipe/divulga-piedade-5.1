import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, Loader2, Camera, Car, Image as ImageIcon, AlertCircle, Eye, Star, Phone, MessageCircle, ChevronDown, X } from 'lucide-react';
import { toast } from 'sonner';
import LoadingScreen from '@/components/common/LoadingScreen';
import { uploadImagem } from '@/services/uploadImage';
import { Drawer, DrawerContent } from '@/components/ui/drawer';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import CityMultiSelect from '@/components/auth/CityMultiSelect';
import { parseCityFromDb } from '@/utils/cityHelpers';

interface DriverForm {
  name: string;
  whatsapp: string;
  phone: string;
  avatar_url: string;
  vehicle_photo: string;
  cover_image: string;
  bio: string;
  cities: string[];
}

type UploadField = 'avatar_url' | 'vehicle_photo' | 'cover_image';

const DriverEditProfile: React.FC = () => {
  const navigate = useNavigate();
  const { driverId } = useParams<{ driverId: string }>();
  const { user } = useAuth();

  const [form, setForm] = useState<DriverForm>({
    name: '', whatsapp: '', phone: '',
    avatar_url: '', vehicle_photo: '', cover_image: '', bio: '', cities: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  const [driverUserId, setDriverUserId] = useState<string | null>(null);
  const [uploading, setUploading] = useState<Record<UploadField, boolean>>({
    avatar_url: false, vehicle_photo: false, cover_image: false,
  });
  const [showPreview, setShowPreview] = useState(false);
  const [bioOpen, setBioOpen] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const vehicleInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!driverId || !user) return;

    const fetchDriver = async () => {
      const { data, error } = await supabase.rpc('get_driver_edit_data', {
        p_driver_id: parseInt(driverId),
      });

      if (error || !data) {
        toast.error('Motorista não encontrado ou sem permissão');
        navigate(`/driver/${driverId}`);
        return;
      }

      const d = data as any;
      setDriverUserId(d.user_id);
      setIsOwner(true);

      setForm({
        name: d.name || '',
        whatsapp: d.whatsapp || '',
        phone: d.phone || '',
        avatar_url: d.avatar_url || '',
        vehicle_photo: d.vehicle_photo || '',
        cover_image: d.cover_image || '',
        bio: d.bio || '',
        cities: parseCityFromDb(d.city),
      });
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
    const { error } = await supabase.rpc('update_driver_profile', {
      p_driver_id: parseInt(driverId!),
      p_name: form.name,
      p_whatsapp: form.whatsapp || null,
      p_phone: form.phone || null,
      p_avatar_url: form.avatar_url || null,
      p_vehicle_photo: form.vehicle_photo || null,
      p_cover_image: form.cover_image || null,
      p_bio: form.bio || null,
      p_city: form.cities.length > 0 ? JSON.stringify(form.cities) : null,
    });

    if (error) {
      toast.error('Erro ao salvar: ' + error.message);
    } else {
      toast.success('Perfil atualizado com sucesso!');
      navigate(`/driver/${driverId}`);
    }
    setSaving(false);
  };

  const defaultCover = "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&h=400&fit=crop";
  const previewAvatar = form.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'M')}&background=random`;
  const previewCover = form.cover_image || defaultCover;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/driver/${driverId}`)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold flex-1">Editar meu perfil</h1>
          <Button variant="outline" size="sm" onClick={() => setShowPreview(true)} className="gap-1.5">
            <Eye className="h-4 w-4" />
            Prévia
          </Button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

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

        {/* Foto de Perfil + Foto do Veículo lado a lado */}
        <div className="grid grid-cols-2 gap-4">
          {/* Foto de Perfil */}
          <div>
            <Label className="mb-2 block font-medium">Foto de Perfil</Label>
            <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={e => onFileChange(e, 'avatar_url', 'avatar')} />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="relative w-full h-36 rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors overflow-hidden flex items-center justify-center bg-muted/30"
              disabled={uploading.avatar_url}
            >
              {form.avatar_url ? (
                <img src={form.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground">
                  <Camera className="h-8 w-8" />
                  <span className="text-xs text-center">Clique para adicionar foto</span>
                </div>
              )}
              {uploading.avatar_url && (
                <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              )}
              {form.avatar_url && (
                <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-md">
                  Trocar
                </div>
              )}
            </button>
          </div>

          {/* Foto do Veículo */}
          <div>
            <Label className="mb-2 block font-medium">Foto do Veículo</Label>
            <input ref={vehicleInputRef} type="file" accept="image/*" className="hidden" onChange={e => onFileChange(e, 'vehicle_photo', 'post')} />
            <button
              type="button"
              onClick={() => vehicleInputRef.current?.click()}
              className="relative w-full h-36 rounded-xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors overflow-hidden flex items-center justify-center bg-muted/30"
              disabled={uploading.vehicle_photo}
            >
              {form.vehicle_photo ? (
                <img src={form.vehicle_photo} alt="Veículo" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground">
                  <Car className="h-8 w-8" />
                  <span className="text-xs text-center">Clique para adicionar foto</span>
                </div>
              )}
              {uploading.vehicle_photo && (
                <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              )}
              {form.vehicle_photo && (
                <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-md">
                  Trocar
                </div>
              )}
            </button>
          </div>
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

        <CityMultiSelect
          value={form.city ? [form.city] : []}
          onChange={(cities) => updateField('city', cities[0] || '')}
          label="Cidade de atuação"
          maxSelection={1}
        />

        <div>
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" value={form.bio} onChange={e => updateField('bio', e.target.value)} rows={3} placeholder="Conte um pouco sobre você..." className="mt-1" />
        </div>

        {/* Botão Prévia + Salvar */}
        <div className="pb-8 space-y-3">
          <Button
            variant="outline"
            onClick={() => setShowPreview(true)}
            className="w-full gap-2"
            size="lg"
          >
            <Eye className="h-4 w-4" />
            Pré-visualizar perfil
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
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

      {/* Preview Drawer */}
      <Drawer open={showPreview} onOpenChange={setShowPreview}>
        <DrawerContent className="h-[92vh] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold text-sm">Pré-visualização do perfil</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setShowPreview(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="mx-4 mt-3 shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-700 dark:text-yellow-400 text-xs">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Prévia — os dados só serão publicados após salvar.</span>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* Banner */}
            <div className="relative w-full h-48 overflow-hidden">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${previewCover})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-background" />
            </div>

            {/* Avatar + Name */}
            <div className="relative flex items-end gap-4 -mt-16 px-4">
              <Avatar className="w-28 h-28 border-4 border-background rounded-full shadow-lg shrink-0">
                <AvatarImage src={previewAvatar} alt={form.name} />
                <AvatarFallback>{(form.name || 'M').charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col pb-1">
                <h1 className="text-xl font-bold leading-tight">{form.name || 'Seu nome'}</h1>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm text-muted-foreground">Sem avaliações ainda</span>
                </div>
              </div>
            </div>

            {/* Contact buttons (disabled) */}
            <div className="px-4 mt-3 flex gap-2">
              <Button variant="default" size="sm" disabled className="flex-1 gap-1.5 opacity-60 cursor-not-allowed">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </Button>
              <Button variant="outline" size="sm" disabled className="flex-1 gap-1.5 opacity-60 cursor-not-allowed">
                <Phone className="h-4 w-4" /> Ligar
              </Button>
            </div>
            <p className="px-4 mt-1 text-[11px] text-muted-foreground">Botões desativados na prévia — salve para ativar</p>

            {/* Bio */}
            <div className="px-4 mt-4 space-y-3">
              {form.bio && (
                <Collapsible open={bioOpen} onOpenChange={setBioOpen}>
                  <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
                    <p className={`text-sm text-muted-foreground leading-relaxed ${!bioOpen ? 'line-clamp-2' : ''}`}>
                      {form.bio}
                    </p>
                    {form.bio.length > 100 && (
                      <CollapsibleTrigger className="mt-2 flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                        {bioOpen ? 'Ver menos' : 'Ler mais'}
                        <ChevronDown className={`w-3 h-3 transition-transform ${bioOpen ? 'rotate-180' : ''}`} />
                      </CollapsibleTrigger>
                    )}
                  </div>
                </Collapsible>
              )}

              {/* Vehicle photo preview */}
              {form.vehicle_photo && (
                <div className="rounded-lg overflow-hidden border border-border">
                  <img src={form.vehicle_photo} alt="Foto do veículo" className="w-full h-48 object-cover" />
                </div>
              )}

              <div className="pb-8" />
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default DriverEditProfile;
