import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Loader2, Plus, Pencil, Trash2, Eye, MousePointer, Image, ExternalLink, Weight, ArrowLeft, Save } from 'lucide-react';
import ElegantAlert from '@/components/common/ElegantAlert';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';

interface Advertisement {
  id: number;
  title: string;
  image_url: string | null;
  link_url: string | null;
  redirect_url: string | null;
  active: boolean | null;
  views: number | null;
  clicks: number | null;
  weight: number | null;
  expires_at: string | null;
  created_at: string | null;
}

const emptyForm = {
  title: '',
  image_url: '',
  redirect_url: '',
  active: true,
  weight: 1,
  expires_at: '',
};

// ─── Form/Edit Page ───────────────────────────────────────────────────────────
interface AdFormPageProps {
  editingAd: Advertisement | null;
  form: typeof emptyForm;
  setForm: React.Dispatch<React.SetStateAction<typeof emptyForm>>;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
}

const AdFormPage: React.FC<AdFormPageProps> = ({ editingAd, form, setForm, onSave, onCancel, saving }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione uma imagem válida'); return; }
    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `ad_${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('advertisement-images')
        .upload(fileName, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('advertisement-images').getPublicUrl(fileName);
      setForm(f => ({ ...f, image_url: urlData.publicUrl }));
      toast.success('Imagem enviada com sucesso');
    } catch {
      toast.error('Erro ao enviar imagem');
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onCancel} className="h-9 w-9">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h3 className="font-semibold text-foreground text-lg">
            {editingAd ? 'Editar Promoção' : 'Nova Promoção'}
          </h3>
          <p className="text-xs text-muted-foreground">
            {editingAd ? `Editando: ${editingAd.title}` : 'Preencha os dados do banner'}
          </p>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── Form ── */}
        <div className="space-y-5">
          <div className="space-y-1.5">
            <Label>Título *</Label>
            <Input
              placeholder="Ex: Coca-Cola com desconto"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Imagem *</Label>
            <div className="flex gap-2">
              <Input
                placeholder="URL da imagem"
                value={form.image_url}
                onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
              >
                {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Image className="h-4 w-4" />}
              </Button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <p className="text-xs text-muted-foreground">Cole uma URL ou clique no ícone para fazer upload</p>

            {/* Image large preview */}
            {form.image_url && (
              <div className="mt-2 rounded-xl overflow-hidden border border-border aspect-video w-full">
                <img
                  src={form.image_url}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Link ao clicar</Label>
            <Input
              placeholder="https://exemplo.com/promoção"
              value={form.redirect_url}
              onChange={e => setForm(f => ({ ...f, redirect_url: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">Deixe em branco se não quiser redirecionar</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Peso (prioridade)</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={form.weight}
                onChange={e => setForm(f => ({ ...f, weight: parseInt(e.target.value) || 1 }))}
              />
              <p className="text-xs text-muted-foreground">Maior = mais destaque</p>
            </div>
            <div className="space-y-1.5">
              <Label>Expiração</Label>
              <Input
                type="datetime-local"
                value={form.expires_at}
                onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div>
              <Label className="text-sm">Ativo</Label>
              <p className="text-xs text-muted-foreground">Exibir na página inicial</p>
            </div>
            <Switch checked={form.active} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} />
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onCancel} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={onSave} disabled={saving} className="flex-1">
              {saving
                ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Salvando...</>
                : <><Save className="h-4 w-4 mr-2" />{editingAd ? 'Salvar alterações' : 'Criar promoção'}</>
              }
            </Button>
          </div>
        </div>

        {/* ── Live Preview ── */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Preview — como aparece no app
          </Label>

          {/* Phone mockup */}
          <div className="relative mx-auto w-[220px]">
            <div className="rounded-[2rem] border-[6px] border-foreground/20 bg-background overflow-hidden shadow-2xl">
              {/* Status bar */}
              <div className="bg-muted/60 px-3 py-1.5 flex items-center justify-between">
                <span className="text-[9px] font-semibold text-foreground/60">9:41</span>
                <div className="flex gap-1 items-center">
                  <div className="w-3 h-1.5 rounded-sm bg-foreground/40 relative">
                    <div className="absolute inset-y-0 left-0 w-2/3 bg-foreground/60 rounded-sm" />
                  </div>
                </div>
              </div>

              {/* App content */}
              <div className="bg-background p-2 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-2 w-20 bg-primary/30 rounded" />
                  <div className="flex gap-1">
                    <div className="w-4 h-4 rounded-full bg-muted" />
                    <div className="w-4 h-4 rounded-full bg-muted" />
                  </div>
                </div>
                <div className="h-5 bg-muted rounded-full w-full" />

                {/* Banner */}
                <div className="rounded-lg overflow-hidden relative" style={{ height: '90px' }}>
                  {form.image_url ? (
                    <>
                      <img
                        src={form.image_url}
                        alt={form.title || 'Preview'}
                        className="w-full h-full object-cover"
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      {form.title && (
                        <div className="absolute bottom-1.5 left-2 right-2">
                          <p className="text-white font-semibold text-[8px] leading-tight line-clamp-2">{form.title}</p>
                        </div>
                      )}
                      {form.redirect_url && (
                        <div className="absolute top-1.5 right-1.5 bg-white/90 rounded-full p-0.5">
                          <ExternalLink className="h-2 w-2 text-primary" />
                        </div>
                      )}
                      {!form.active && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white text-[8px] font-bold">INATIVO</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full bg-muted flex flex-col items-center justify-center gap-1">
                      <Image className="h-6 w-6 text-muted-foreground/40" />
                      <p className="text-[8px] text-muted-foreground/60">Adicione uma imagem</p>
                    </div>
                  )}
                </div>

                <div className="flex justify-center gap-1">
                  <div className="w-4 h-1 rounded-full bg-primary" />
                  <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                </div>

                <div className="flex items-center justify-between">
                  <div className="h-1.5 w-12 bg-foreground/20 rounded" />
                  <div className="h-1.5 w-10 bg-primary/30 rounded" />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {[1, 2].map(i => (
                    <div key={i} className="rounded-lg bg-muted h-14 flex flex-col justify-end p-1.5 gap-0.5">
                      <div className="h-1.5 w-full bg-foreground/10 rounded" />
                      <div className="h-1 w-2/3 bg-foreground/10 rounded" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-background border-t border-border px-2 py-1.5 flex justify-around">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className={`w-4 h-4 rounded ${i === 3 ? 'bg-primary/60' : 'bg-muted'}`} />
                ))}
              </div>
            </div>
          </div>

          {/* Info chips */}
          <div className="flex flex-wrap gap-1.5 justify-center mt-2">
            {form.weight > 1 && (
              <span className="text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium">
                Peso {form.weight} — alta prioridade
              </span>
            )}
            {form.expires_at && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                new Date(form.expires_at) < new Date()
                  ? 'bg-destructive/10 text-destructive'
                  : 'bg-muted text-muted-foreground'
              }`}>
                Expira {new Date(form.expires_at).toLocaleDateString('pt-BR')}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminAdvertisements: React.FC = () => {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingAd, setEditingAd] = useState<Advertisement | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Advertisement | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchAds = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('advertisements')
      .select('*')
      .is('deleted_at', null)
      .order('weight', { ascending: false });
    if (error) toast.error('Erro ao carregar promoções');
    else setAds(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchAds(); }, []);

  const openCreate = () => {
    setEditingAd(null);
    setForm(emptyForm);
    setView('form');
  };

  const openEdit = (ad: Advertisement) => {
    setEditingAd(ad);
    setForm({
      title: ad.title,
      image_url: ad.image_url || '',
      redirect_url: ad.redirect_url || ad.link_url || '',
      active: ad.active ?? true,
      weight: ad.weight ?? 1,
      expires_at: ad.expires_at ? ad.expires_at.slice(0, 16) : '',
    });
    setView('form');
  };

  const handleCancel = () => {
    setView('list');
    setEditingAd(null);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Título obrigatório'); return; }
    if (!form.image_url.trim()) { toast.error('Imagem obrigatória'); return; }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      image_url: form.image_url.trim(),
      redirect_url: form.redirect_url.trim() || null,
      link_url: form.redirect_url.trim() || null,
      active: form.active,
      weight: form.weight,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
    };
    let error;
    if (editingAd) {
      ({ error } = await supabase.from('advertisements').update(payload).eq('id', editingAd.id));
    } else {
      ({ error } = await supabase.from('advertisements').insert(payload));
    }
    if (error) {
      toast.error('Erro ao salvar promoção');
    } else {
      toast.success(editingAd ? 'Promoção atualizada' : 'Promoção criada');
      setView('list');
      fetchAds();
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase
      .from('advertisements')
      .update({ deleted_at: new Date().toISOString(), active: false })
      .eq('id', deleteTarget.id);
    if (error) toast.error('Erro ao excluir');
    else {
      toast.success('Promoção excluída');
      setAds(prev => prev.filter(a => a.id !== deleteTarget.id));
    }
    setDeleting(false);
    setDeleteTarget(null);
  };

  const toggleActive = async (ad: Advertisement) => {
    const { error } = await supabase
      .from('advertisements')
      .update({ active: !ad.active })
      .eq('id', ad.id);
    if (error) toast.error('Erro ao atualizar');
    else setAds(prev => prev.map(a => a.id === ad.id ? { ...a, active: !a.active } : a));
  };

  // ── Form view ──
  if (view === 'form') {
    return (
      <div className="mt-4">
        <AdFormPage
          editingAd={editingAd}
          form={form}
          setForm={setForm}
          onSave={handleSave}
          onCancel={handleCancel}
          saving={saving}
        />
      </div>
    );
  }

  // ── List view ──
  if (loading) return (
    <div className="flex justify-center py-12">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );

  return (
    <div className="mt-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-foreground">Promoções / Banners</h3>
          <p className="text-xs text-muted-foreground">Gerencie os banners exibidos na página inicial</p>
        </div>
        <Button onClick={openCreate} size="sm" className="flex items-center gap-1.5">
          <Plus className="h-4 w-4" /> Nova Promoção
        </Button>
      </div>

      {ads.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Image className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">Nenhuma promoção cadastrada</p>
            <Button onClick={openCreate} variant="outline" size="sm" className="mt-3">
              <Plus className="h-4 w-4 mr-1" /> Criar primeira promoção
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Imagem</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead className="text-center w-20">
                    <div className="flex items-center justify-center gap-1"><Eye className="h-3.5 w-3.5" /> Views</div>
                  </TableHead>
                  <TableHead className="text-center w-20">
                    <div className="flex items-center justify-center gap-1"><MousePointer className="h-3.5 w-3.5" /> Cliques</div>
                  </TableHead>
                  <TableHead className="text-center w-16">
                    <div className="flex items-center justify-center gap-1"><Weight className="h-3.5 w-3.5" /> Peso</div>
                  </TableHead>
                  <TableHead className="text-center w-20">Status</TableHead>
                  <TableHead className="text-right w-24">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ads.map(ad => (
                  <TableRow key={ad.id}>
                    <TableCell>
                      {ad.image_url ? (
                        <button
                          onClick={() => setPreviewImage(ad.image_url)}
                          className="focus:outline-none group relative"
                          title="Clique para ampliar"
                        >
                          <img
                            src={ad.image_url}
                            alt={ad.title}
                            className="w-12 h-10 object-cover rounded-md border border-border group-hover:opacity-80 transition-opacity"
                          />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="h-3.5 w-3.5 text-white drop-shadow" />
                          </div>
                        </button>
                      ) : (
                        <div className="w-12 h-10 bg-muted rounded-md flex items-center justify-center">
                          <Image className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm text-foreground leading-tight">{ad.title}</p>
                        {(ad.redirect_url || ad.link_url) && (
                          <a
                            href={ad.redirect_url || ad.link_url || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline flex items-center gap-1 mt-0.5"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {(ad.redirect_url || ad.link_url || '').substring(0, 30)}...
                          </a>
                        )}
                        {ad.expires_at && (
                          <p className={`text-xs mt-0.5 ${new Date(ad.expires_at) < new Date() ? 'text-destructive' : 'text-muted-foreground'}`}>
                            Expira: {new Date(ad.expires_at).toLocaleDateString('pt-BR')}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">{ad.views ?? 0}</TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">{ad.clicks ?? 0}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="text-xs">{ad.weight ?? 1}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch checked={ad.active ?? false} onCheckedChange={() => toggleActive(ad)} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => openEdit(ad)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteTarget(ad)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <ElegantAlert
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          type="error"
          title="Excluir Promoção"
          message={`Tem certeza que deseja excluir a promoção "${deleteTarget.title}"? Esta ação não pode ser desfeita.`}
          confirmText="Excluir"
          cancelText="Cancelar"
          isLoading={deleting}
        />
      )}

      {/* Lightbox */}
      <Lightbox
        open={!!previewImage}
        close={() => setPreviewImage(null)}
        slides={previewImage ? [{ src: previewImage }] : []}
        plugins={[Zoom, Thumbnails]}
        carousel={{ finite: true }}
        render={{ buttonPrev: () => null, buttonNext: () => null }}
      />
    </div>
  );
};

export default AdminAdvertisements;
