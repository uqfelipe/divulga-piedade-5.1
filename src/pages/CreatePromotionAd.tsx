import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import {
  Image,
  Link,
  Megaphone,
  CheckCircle,
  Loader2,
  Upload,
  Calendar,
  DollarSign,
  ArrowRight,
  Star,
  Eye,
  Clock,
} from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';

const PROMOTION_PRICE = 100;
const PROMOTION_HOURS = 24;

const CreatePromotionAd: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [profile, setProfile] = useState<{ name: string; avatar_url: string | null } | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    supabase
      .from('profiles')
      .select('name, avatar_url')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data) setProfile(data);
      });
  }, [user, navigate]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Selecione uma imagem válida', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Imagem muito grande. Máximo 5MB.', variant: 'destructive' });
      return;
    }

    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `promo_${user!.id}_${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('advertisement-images')
        .upload(fileName, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage
        .from('advertisement-images')
        .getPublicUrl(fileName);
      setImageUrl(urlData.publicUrl);
      toast({ title: 'Imagem enviada!' });
    } catch {
      toast({ title: 'Erro ao enviar imagem', variant: 'destructive' });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast({ title: 'Informe o título do anúncio', variant: 'destructive' });
      return;
    }
    if (!imageUrl.trim()) {
      toast({ title: 'Adicione uma imagem ao anúncio', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      // Store ad data in sessionStorage and navigate to payment
      const adData = {
        type: 'promotion_ad',
        title: title.trim(),
        image_url: imageUrl.trim(),
        redirect_url: redirectUrl.trim() || null,
        user_id: user!.id,
        seller_name: profile?.name || '',
        seller_avatar: profile?.avatar_url || '',
      };
      sessionStorage.setItem('promotionAdData', JSON.stringify(adData));
      navigate('/anunciar-promocao/pagamento');
    } catch {
      toast({ title: 'Erro ao processar. Tente novamente.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const isValid = title.trim().length >= 3 && imageUrl.trim().length > 0;

  return (
    <div className="min-h-screen pb-20">
      <Header title="Anunciar Promoção" showBackButton />

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">

        {/* How it works */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Como funciona</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary shrink-0" />
                <span>Seu banner aparece no carrossel da tela inicial</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-primary shrink-0" />
                <span>Alcance todos os usuários da plataforma</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary shrink-0" />
                <span>{PROMOTION_HOURS} horas de exibição após aprovação</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                <span>Revisão pelo admin antes de publicar</span>
              </div>
            </div>
            <div className="border-t pt-3 flex items-center justify-between">
              <span className="font-semibold text-sm">Valor:</span>
              <Badge className="text-base font-bold px-3 py-1 bg-primary text-primary-foreground">
                R$ {PROMOTION_PRICE.toFixed(2).replace('.', ',')}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Form */}
        <Card>
          <CardContent className="p-4 space-y-4">
            <h3 className="font-semibold text-base">Dados do anúncio</h3>

            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="title">
                Título <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="Ex: Promoção especial de verão – 30% off"
                value={title}
                onChange={e => setTitle(e.target.value)}
                maxLength={80}
              />
              <p className="text-xs text-muted-foreground">{title.length}/80 caracteres</p>
            </div>

            {/* Image */}
            <div className="space-y-1.5">
              <Label>
                Imagem do banner <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="URL da imagem"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="shrink-0"
                >
                  {uploadingImage
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <Upload className="h-4 w-4" />
                  }
                </Button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              <p className="text-xs text-muted-foreground">
                Recomendado: proporção 16:9 (ex: 1200×628px). Máx 5MB.
              </p>

              {imageUrl && (
                <div className="mt-2 rounded-xl overflow-hidden border border-border aspect-video w-full">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={e => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            {/* Redirect URL */}
            <div className="space-y-1.5">
              <Label htmlFor="redirectUrl" className="flex items-center gap-1.5">
                <Link className="h-3.5 w-3.5" />
                Link ao clicar <span className="text-muted-foreground text-xs font-normal">(opcional)</span>
              </Label>
              <Input
                id="redirectUrl"
                placeholder="https://seunegocio.com.br/promocao"
                value={redirectUrl}
                onChange={e => setRedirectUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Ao clicar no banner, o usuário será redirecionado para este link.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card className="border-border">
          <CardContent className="p-4 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              Resumo do pedido
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Banner no carrossel</span>
                <span className="font-medium">{PROMOTION_HOURS} horas</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expiração</span>
                <span className="font-medium flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Após aprovação
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="font-semibold">Total via PIX</span>
                <span className="font-bold text-primary text-base">
                  R$ {PROMOTION_PRICE.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button
          className="w-full h-12 text-base font-semibold"
          onClick={handleSubmit}
          disabled={!isValid || submitting}
        >
          {submitting ? (
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
          ) : (
            <ArrowRight className="h-5 w-5 mr-2" />
          )}
          Pagar R$ {PROMOTION_PRICE.toFixed(2).replace('.', ',')} via PIX
        </Button>

        <Button variant="outline" className="w-full" onClick={() => navigate(-1)}>
          Cancelar
        </Button>
      </div>

      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default CreatePromotionAd;
