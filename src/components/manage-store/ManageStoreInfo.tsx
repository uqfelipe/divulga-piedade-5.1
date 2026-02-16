import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Loader2, Save } from 'lucide-react';
import type { StoreBusiness } from '@/hooks/useManageStore';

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
  });

  const [openingHours, setOpeningHours] = useState<Record<string, DayHours>>({});

  useEffect(() => {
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
    });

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave({ ...form, opening_hours: openingHours });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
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
          <Input value={form.category} onChange={e => handleChange('category', e.target.value)} placeholder="Ex: Restaurante, Loja, Serviço..." />
        </div>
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
                    <input
                      type="time"
                      value={day.open}
                      onChange={(e) => handleHoursChange(key, 'open', e.target.value)}
                      className="w-[120px] text-sm h-10 rounded-md border border-input bg-background px-3 py-2 text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-calendar-picker-indicator]:invert-0 dark:[&::-webkit-calendar-picker-indicator]:invert"
                      lang="pt-BR"
                      step="60"
                    />
                    <span className="text-muted-foreground text-sm">às</span>
                    <input
                      type="time"
                      value={day.close}
                      onChange={(e) => handleHoursChange(key, 'close', e.target.value)}
                      className="w-[120px] text-sm h-10 rounded-md border border-input bg-background px-3 py-2 text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-calendar-picker-indicator]:invert-0 dark:[&::-webkit-calendar-picker-indicator]:invert"
                      lang="pt-BR"
                      step="60"
                    />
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

      <Button type="submit" disabled={saving} className="w-full">
        {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
        Salvar Informações
      </Button>
    </form>
  );
};

export default ManageStoreInfo;
