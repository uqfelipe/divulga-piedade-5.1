import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Loader2, Save, Link, Copy, Check } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { StoreBusiness } from '@/hooks/useManageStore';
import { supabase } from '@/integrations/supabase/client';
import { AlertCircle } from 'lucide-react';
import CityMultiSelect from '@/components/auth/CityMultiSelect';
import { parseCityFromDb } from '@/utils/cityHelpers';

const CATEGORIES = [
  "Alimentação",
  "Beleza e Estética",
  "Comércio",
  "Educação",
  "Esporte e Lazer",
  "Moda e Vestuário",
  "Oficina e Mecânica",
  "Pet Shop e Veterinária",
  "Saúde",
  "Serviços",
  "Tecnologia",
  "Outro",
];

const HOURS_OPTIONS = Array.from({ length: 24 }, (_, h) =>
  ['00', '30'].map(m => `${String(h).padStart(2, '0')}:${m}`)
).flat();

const DAYS = [
  { key: 'segunda', label: 'Segunda-feira' },
  { key: 'terca', label: 'Terça-feira' },
  { key: 'quarta', label: 'Quarta-feira' },
  { key: 'quinta', label: 'Quinta-feira' },
  { key: 'sexta', label: 'Sexta-feira' },
  { key: 'sabado', label: 'Sábado' },
  { key: 'domingo', label: 'Domingo' },
];

interface DayHours {
  open: string;
  close: string;
  closed?: boolean;
}

interface ManageStoreInfoProps {
  business: StoreBusiness;
  onSave: (info: Partial<StoreBusiness>) => Promise<boolean>;
  saving: boolean;
}

const ManageStoreInfo: React.FC<ManageStoreInfoProps> = ({ business, onSave, saving }) => {
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [slugCopied, setSlugCopied] = useState(false);
  const [slug, setSlug] = useState('');
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const slugCheckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    instagram: '',
    facebook: '',
    address_street: '',
    address_number: '',
    address_neighborhood: '',
    address_city: '',
    address_state: '',
    address_zip: '',
    delivery: false,
    takeout: false,
    accepts_card: true,
    accepts_pix: true,
    is_open: true,
    oculto: false,
  });

  const [openingHours, setOpeningHours] = useState<Record<string, DayHours>>({});

  useEffect(() => {
    setSlug(business.slug || '');
    setForm({
      name: business.name || '',
      description: business.description || '',
      category: business.category || '',
      phone: business.phone || '',
      whatsapp: business.whatsapp || '',
      email: business.email || '',
      website: business.website || '',
      instagram: business.instagram || '',
      facebook: business.facebook || '',
      address_street: business.address_street || '',
      address_number: business.address_number || '',
      address_neighborhood: business.address_neighborhood || '',
      address_city: business.address_city || '',
      address_state: business.address_state || '',
      address_zip: business.address_zip || '',
      delivery: business.delivery || false,
      takeout: business.takeout || false,
      accepts_card: business.accepts_card !== false,
      accepts_pix: business.accepts_pix !== false,
      is_open: business.is_open !== false,
      oculto: business.oculto ?? false,
    });

    // Initialize selected cities from business.city (jsonb)
    setSelectedCities(parseCityFromDb(business.city));

    // Initialize opening hours
    const hours: Record<string, DayHours> = {};
    const existing = business.opening_hours || {};
    DAYS.forEach(({ key }) => {
      const dayData = existing[key];
      hours[key] = {
        open: dayData?.open || '08:00',
        close: dayData?.close || '18:00',
        closed: dayData?.closed ?? false,
      };
    });
    setOpeningHours(hours);
  }, [business]);

  const handleChange = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleHoursChange = (day: string, field: keyof DayHours, value: string | boolean) => {
    setOpeningHours(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const sanitizeSlug = (value: string) => {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-');
  };

  const checkSlugAvailability = useCallback(async (newSlug: string) => {
    if (!newSlug || newSlug.length < 2) {
      setSlugStatus('idle');
      return;
    }
    if (newSlug === business.slug) {
      setSlugStatus('available');
      return;
    }
    setSlugStatus('checking');
    const { data } = await supabase
      .from('business_profiles')
      .select('business_id')
      .eq('slug', newSlug)
      .neq('business_id', business.business_id)
      .maybeSingle();
    setSlugStatus(data ? 'taken' : 'available');
  }, [business.slug, business.business_id]);

  const handleSlugChange = (value: string) => {
    const sanitized = sanitizeSlug(value);
    setSlug(sanitized);
    setSlugStatus('idle');
    if (slugCheckTimer.current) clearTimeout(slugCheckTimer.current);
    slugCheckTimer.current = setTimeout(() => checkSlugAvailability(sanitized), 500);
  };

  const copyLink = () => {
    const fullUrl = `https://divulgacaratinga.com/c/${slug}`;
    navigator.clipboard.writeText(fullUrl);
    setSlugCopied(true);
    setTimeout(() => setSlugCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (slugStatus === 'taken') return;
    if (selectedCities.length === 0) return;
    await onSave({ ...form, slug, opening_hours: openingHours, city: selectedCities });
  };

  const slugBorderClass = slugStatus === 'taken' ? 'border-destructive' : slugStatus === 'available' ? 'border-green-500' : 'border-border';

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      {/* Visibility Toggle */}
      <Card className="p-3 sm:p-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-semibold">Visível no aplicativo</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              {form.oculto ? 'Sua loja está oculta para os usuários' : 'Sua loja está visível para todos'}
            </p>
          </div>
          <Switch checked={!form.oculto} onCheckedChange={v => handleChange('oculto', !v)} />
        </div>
      </Card>

      {/* Store Link */}
      <Card className="p-3 sm:p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Link className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-foreground text-sm sm:text-base">Link da Loja</h3>
        </div>
        <div className="space-y-2">
          <div className={`flex items-center gap-1 rounded-lg border ${slugBorderClass} bg-muted/50 px-3 py-2 transition-colors`}>
            <span className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">divulgacaratinga.com/c/</span>
            <input
              value={slug}
              onChange={e => handleSlugChange(e.target.value)}
              className="flex-1 bg-transparent text-xs sm:text-sm text-foreground font-medium outline-none min-w-0"
              placeholder="sua-loja"
            />
            {slugStatus === 'checking' && (
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground shrink-0" />
            )}
            {slugStatus === 'available' && (
              <Check className="w-4 h-4 text-green-500 shrink-0" />
            )}
            {slugStatus === 'taken' && (
              <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
            )}
            <button
              type="button"
              onClick={copyLink}
              className="ml-1 p-1 rounded hover:bg-muted transition-colors"
              title="Copiar link"
            >
              {slugCopied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          </div>
          {slugStatus === 'taken' && (
            <p className="text-xs text-destructive flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Este link já está em uso. Escolha outro.
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Use apenas letras minúsculas, números e hífens. Este é o link que seus clientes usarão para acessar sua loja.
          </p>
        </div>
      </Card>

      {/* Basic Info */}
      <Card className="p-3 sm:p-4 space-y-3 sm:space-y-4">
        <h3 className="font-semibold text-foreground text-sm sm:text-base">Informações Básicas</h3>
        <div>
          <Label>Nome da Loja</Label>
          <Input value={form.name} onChange={e => handleChange('name', e.target.value)} required />
        </div>
        <div>
          <Label>Descrição</Label>
          <Textarea value={form.description} onChange={e => handleChange('description', e.target.value)} rows={3} />
        </div>
        <div>
          <Label>Categoria</Label>
          <Select value={form.category} onValueChange={(v) => handleChange('category', v)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione a categoria" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <CityMultiSelect
          value={selectedCities}
          onChange={setSelectedCities}
          error={selectedCities.length === 0}
          maxSelection={1}
        />
      </Card>

      {/* Contact */}
      <Card className="p-3 sm:p-4 space-y-3 sm:space-y-4">
        <h3 className="font-semibold text-foreground text-sm sm:text-base">Contato</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label>Telefone</Label>
            <Input value={form.phone} onChange={e => handleChange('phone', e.target.value)} />
          </div>
          <div>
            <Label>WhatsApp</Label>
            <Input value={form.whatsapp} onChange={e => handleChange('whatsapp', e.target.value)} />
          </div>
          <div>
            <Label>E-mail</Label>
            <Input value={form.email} onChange={e => handleChange('email', e.target.value)} type="email" />
          </div>
          <div>
            <Label>Website</Label>
            <Input value={form.website} onChange={e => handleChange('website', e.target.value)} />
          </div>
          <div>
            <Label>Instagram</Label>
            <Input value={form.instagram} onChange={e => handleChange('instagram', e.target.value)} placeholder="@usuario" />
          </div>
          <div>
            <Label>Facebook</Label>
            <Input value={form.facebook} onChange={e => handleChange('facebook', e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Address */}
      <Card className="p-3 sm:p-4 space-y-3 sm:space-y-4">
        <h3 className="font-semibold text-foreground text-sm sm:text-base">Endereço</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Label>Rua</Label>
            <Input value={form.address_street} onChange={e => handleChange('address_street', e.target.value)} />
          </div>
          <div>
            <Label>Número</Label>
            <Input value={form.address_number} onChange={e => handleChange('address_number', e.target.value)} />
          </div>
          <div>
            <Label>Bairro</Label>
            <Input value={form.address_neighborhood} onChange={e => handleChange('address_neighborhood', e.target.value)} />
          </div>
          <div>
            <Label>Cidade</Label>
            <Input value={form.address_city} onChange={e => handleChange('address_city', e.target.value)} />
          </div>
          <div>
            <Label>Estado</Label>
            <Input value={form.address_state} onChange={e => handleChange('address_state', e.target.value)} maxLength={2} />
          </div>
          <div>
            <Label>CEP</Label>
            <Input value={form.address_zip} onChange={e => handleChange('address_zip', e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Opening Hours */}
      <Card className="p-3 sm:p-4 space-y-3 sm:space-y-4">
        <h3 className="font-semibold text-foreground text-sm sm:text-base">Horário de Funcionamento</h3>
        <div className="space-y-3">
          {DAYS.map(({ key, label }) => {
            const day = openingHours[key];
            if (!day) return null;
            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {day.closed ? 'Fechado' : 'Aberto'}
                    </span>
                    <Switch
                      checked={!day.closed}
                      onCheckedChange={(v) => handleHoursChange(key, 'closed', !v)}
                    />
                  </div>
                </div>
                {!day.closed && (
                  <div className="flex items-center gap-2 pl-0 sm:pl-4">
                    <Select value={day.open} onValueChange={(v) => handleHoursChange(key, 'open', v)}>
                      <SelectTrigger className="w-[100px] text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {HOURS_OPTIONS.map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <span className="text-muted-foreground text-sm">às</span>
                    <Select value={day.close} onValueChange={(v) => handleHoursChange(key, 'close', v)}>
                      <SelectTrigger className="w-[100px] text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {HOURS_OPTIONS.map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Options */}
      <Card className="p-3 sm:p-4 space-y-3 sm:space-y-4">
        <h3 className="font-semibold text-foreground text-sm sm:text-base">Opções</h3>
        <div className="space-y-3">
          {[
            { key: 'is_open', label: 'Loja aberta' },
            { key: 'delivery', label: 'Delivery' },
            { key: 'takeout', label: 'Retirada no local' },
            { key: 'accepts_card', label: 'Aceita cartão' },
            { key: 'accepts_pix', label: 'Aceita PIX' },
          ].map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between">
              <Label>{label}</Label>
              <Switch checked={form[key as keyof typeof form] as boolean} onCheckedChange={v => handleChange(key, v)} />
            </div>
          ))}
        </div>
      </Card>

      <Button type="submit" disabled={saving || slugStatus === 'taken' || slugStatus === 'checking' || selectedCities.length === 0} className="w-full">
        {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
        Salvar Informações
      </Button>
    </form>
  );
};

export default ManageStoreInfo;
