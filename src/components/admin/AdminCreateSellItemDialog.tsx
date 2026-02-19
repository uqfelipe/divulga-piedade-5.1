import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DollarSign, RefreshCw, Gift, X, ImagePlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadSellItemImages } from '@/utils/sellItemImageUpload';
import { parseCurrency } from '@/utils/priceFormatter';
import { formatPhoneNumber } from '@/utils/phoneValidator';

const CATEGORIES = [
  'Eletrônicos', 'Roupas e Acessórios', 'Móveis e Decoração', 'Veículos',
  'Imóveis', 'Esportes e Lazer', 'Brinquedos e Jogos', 'Livros e Revistas',
  'Alimentos', 'Serviços', 'Outros'
];

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const AdminCreateSellItemDialog: React.FC<Props> = ({ open, onClose, onCreated }) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [displayPrice, setDisplayPrice] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: 0,
    location: '',
    whatsapp: '',
    itemType: 'sell' as 'sell' | 'trade' | 'donate',
    category: '',
    sellerName: '',
    sellerAvatar: '',
  });

  // Pre-fill admin's profile data
  useEffect(() => {
    if (!open || !user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('name, avatar_url, whatsapp, neighborhood, city')
        .eq('id', user.id)
        .single();
      if (data) {
        setForm(f => ({
          ...f,
          sellerName: data.name || '',
          sellerAvatar: data.avatar_url || '',
          whatsapp: data.whatsapp ? formatPhoneNumber(data.whatsapp) : '',
          location: [data.neighborhood, data.city].filter(Boolean).join(', '),
        }));
      }
    };
    fetch();
  }, [open, user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    if (selectedImages.length + files.length > 5) {
      toast.error('Máximo de 5 imagens');
      return;
    }
    setSelectedImages(prev => [...prev, ...files]);
    setImagePreviewUrls(prev => [...prev, ...files.map(f => URL.createObjectURL(f))]);
  };

  const removeImage = (idx: number) => {
    URL.revokeObjectURL(imagePreviewUrls[idx]);
    setSelectedImages(prev => prev.filter((_, i) => i !== idx));
    setImagePreviewUrls(prev => prev.filter((_, i) => i !== idx));
  };

  const handleClose = () => {
    setForm({ title: '', description: '', price: 0, location: '', whatsapp: '', itemType: 'sell', category: '', sellerName: '', sellerAvatar: '' });
    setSelectedImages([]);
    setImagePreviewUrls([]);
    setDisplayPrice('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (selectedImages.length < 1) {
      toast.error('Adicione pelo menos 1 imagem');
      return;
    }
    if (!form.title.trim() || form.title.length < 5) {
      toast.error('Título deve ter no mínimo 5 caracteres');
      return;
    }
    if (!form.description.trim() || form.description.length < 20) {
      toast.error('Descrição deve ter no mínimo 20 caracteres');
      return;
    }
    if (!form.location.trim()) {
      toast.error('Localização é obrigatória');
      return;
    }
    if (!form.whatsapp.trim()) {
      toast.error('WhatsApp é obrigatório');
      return;
    }
    if (form.itemType !== 'donate' && (!form.price || form.price <= 0)) {
      toast.error('Informe o preço do item');
      return;
    }

    setIsSubmitting(true);
    try {
      const imageUrls = await uploadSellItemImages(selectedImages);

      const { error } = await supabase.from('sell_items').insert({
        title: form.title.trim(),
        description: form.description.trim(),
        price: form.itemType === 'donate' ? 0 : form.price,
        images: imageUrls,
        location: form.location.trim(),
        item_type: form.itemType,
        category: form.category || null,
        seller_name: form.sellerName || 'Admin',
        seller_avatar: form.sellerAvatar || null,
        whatsapp: form.whatsapp.replace(/\D/g, '') || null,
        user_id: user.id,
        seller_id: user.id,
        is_active: true,
      });

      if (error) throw error;

      toast.success('Anúncio criado com sucesso!');
      onCreated();
      handleClose();
    } catch (err) {
      toast.error('Erro ao criar anúncio');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && handleClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Anúncio (Admin)</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Item type */}
          <div className="space-y-1.5">
            <Label>Tipo de anúncio</Label>
            <RadioGroup
              value={form.itemType}
              onValueChange={v => {
                setForm(f => ({ ...f, itemType: v as 'sell' | 'trade' | 'donate', price: v === 'donate' ? 0 : f.price }));
                if (v === 'donate') setDisplayPrice('');
              }}
              className="flex gap-4"
            >
              <div className="flex items-center gap-1.5">
                <RadioGroupItem value="sell" id="a-sell" />
                <Label htmlFor="a-sell" className="flex items-center gap-1 cursor-pointer"><DollarSign className="h-3.5 w-3.5" /> Vender</Label>
              </div>
              <div className="flex items-center gap-1.5">
                <RadioGroupItem value="trade" id="a-trade" />
                <Label htmlFor="a-trade" className="flex items-center gap-1 cursor-pointer"><RefreshCw className="h-3.5 w-3.5" /> Trocar</Label>
              </div>
              <div className="flex items-center gap-1.5">
                <RadioGroupItem value="donate" id="a-donate" />
                <Label htmlFor="a-donate" className="flex items-center gap-1 cursor-pointer"><Gift className="h-3.5 w-3.5" /> Doar</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label>Título *</Label>
            <Input
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Mínimo 5 caracteres"
            />
          </div>

          {/* Price */}
          {form.itemType !== 'donate' && (
            <div className="space-y-1.5">
              <Label>Preço (R$) *</Label>
              <Input
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={displayPrice}
                onChange={e => {
                  setDisplayPrice(e.target.value);
                  setForm(f => ({ ...f, price: parseCurrency(e.target.value) }));
                }}
              />
            </div>
          )}

          {/* Category */}
          <div className="space-y-1.5">
            <Label>Categoria</Label>
            <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label>Descrição *</Label>
            <Textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Mínimo 20 caracteres"
              rows={4}
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <Label>Localização *</Label>
            <Input
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              placeholder="Bairro, cidade"
            />
          </div>

          {/* WhatsApp */}
          <div className="space-y-1.5">
            <Label>WhatsApp de contato *</Label>
            <Input
              value={form.whatsapp}
              onChange={e => setForm(f => ({ ...f, whatsapp: formatPhoneNumber(e.target.value) }))}
              placeholder="(00) 00000-0000"
            />
          </div>

          {/* Seller name override */}
          <div className="space-y-1.5">
            <Label>Nome do vendedor</Label>
            <Input
              value={form.sellerName}
              onChange={e => setForm(f => ({ ...f, sellerName: e.target.value }))}
              placeholder="Nome que aparecerá no anúncio"
            />
          </div>

          {/* Images */}
          <div className="space-y-2">
            <Label>Imagens * (máx. 5)</Label>
            <div className="flex flex-wrap gap-2">
              {imagePreviewUrls.map((url, i) => (
                <div key={i} className="relative h-20 w-20">
                  <img src={url} alt="" className="h-20 w-20 object-cover rounded-md border" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {selectedImages.length < 5 && (
                <label className="h-20 w-20 border-2 border-dashed rounded-md flex flex-col items-center justify-center cursor-pointer hover:bg-muted transition-colors text-muted-foreground">
                  <ImagePlus className="h-5 w-5" />
                  <span className="text-xs mt-1">Adicionar</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={handleClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Publicando...</> : 'Publicar Anúncio'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AdminCreateSellItemDialog;
