import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, Plus, Pencil, Trash2, Eye, MousePointer, Image, ExternalLink, Weight } from 'lucide-react';
import ElegantAlert from '@/components/common/ElegantAlert';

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

const AdminAdvertisements: React.FC = () => {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<Advertisement | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Advertisement | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    setDialogOpen(true);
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
    setDialogOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Selecione uma imagem válida');
      return;
    }

    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const fileName = `ad_${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('advertisement-images')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('advertisement-images')
        .getPublicUrl(fileName);

      setForm(f => ({ ...f, image_url: urlData.publicUrl }));
      toast.success('Imagem enviada com sucesso');
    } catch (err) {
      toast.error('Erro ao enviar imagem');
    } finally {
      setUploadingImage(false);
    }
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
      setDialogOpen(false);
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
                    <div className="flex items-center justify-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> Views
                    </div>
                  </TableHead>
                  <TableHead className="text-center w-20">
                    <div className="flex items-center justify-center gap-1">
                      <MousePointer className="h-3.5 w-3.5" /> Cliques
                    </div>
                  </TableHead>
                  <TableHead className="text-center w-16">
                    <div className="flex items-center justify-center gap-1">
                      <Weight className="h-3.5 w-3.5" /> Peso
                    </div>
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
                        <img
                          src={ad.image_url}
                          alt={ad.title}
                          className="w-12 h-10 object-cover rounded-md border border-border"
                        />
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
                      <Switch
                        checked={ad.active ?? false}
                        onCheckedChange={() => toggleActive(ad)}
                      />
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

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingAd ? 'Editar Promoção' : 'Nova Promoção'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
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
              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Preview"
                  className="w-full h-32 object-cover rounded-lg border border-border mb-2"
                />
              )}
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
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              <p className="text-xs text-muted-foreground">Cole uma URL ou clique no ícone para fazer upload</p>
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
                <p className="text-xs text-muted-foreground">Maior peso = mais destaque</p>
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
              <Switch
                checked={form.active}
                onCheckedChange={v => setForm(f => ({ ...f, active: v }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Salvando...</> : (editingAd ? 'Salvar alterações' : 'Criar promoção')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
    </div>
  );
};

export default AdminAdvertisements;
