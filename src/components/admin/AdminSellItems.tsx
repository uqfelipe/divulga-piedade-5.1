import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Trash2, Eye, EyeOff, CheckCircle, ImageOff, Ban, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ImageLightbox from '@/components/common/ImageLightbox';
import AdminCreateSellItemDialog from './AdminCreateSellItemDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type StatusFilter = 'all' | 'active' | 'hidden' | 'sold';

const AdminSellItems: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [banDialog, setBanDialog] = useState<{ open: boolean; sellerId: string | null; sellerName: string }>({ open: false, sellerId: null, sellerName: '' });
  const [banReason, setBanReason] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const fetchItems = async () => {
    setLoading(true);
    let query = supabase.from('sell_items').select('*').order('created_at', { ascending: false }).limit(100);
    if (search) query = query.ilike('title', `%${search}%`);
    if (statusFilter === 'active') query = query.eq('is_active', true).eq('is_sold', false);
    if (statusFilter === 'hidden') query = query.eq('is_active', false);
    if (statusFilter === 'sold') query = query.eq('is_sold', true);
    const { data } = await query;
    setItems(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, [statusFilter]);

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from('sell_items').update({ is_active: active }).eq('id', id);
    toast.success(active ? 'Anúncio ativado' : 'Anúncio ocultado');
    fetchItems();
  };

  const toggleSold = async (id: string, sold: boolean) => {
    await supabase.from('sell_items').update({ is_sold: sold }).eq('id', id);
    toast.success(sold ? 'Marcado como vendido' : 'Marcado como disponível');
    fetchItems();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este anúncio?')) return;
    await supabase.from('sell_items').delete().eq('id', id);
    toast.success('Anúncio excluído');
    fetchItems();
  };

  const openLightbox = (images: string[], index: number) => {
    setLightboxImages(images);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleBanSeller = async () => {
    if (!banDialog.sellerId) return;
    const { error } = await supabase.from('profiles').update({ 
      is_banned: true, 
      banned_at: new Date().toISOString(),
      ban_reason: banReason || 'Banido pelo administrador via painel de anúncios'
    }).eq('id', banDialog.sellerId);
    
    if (error) {
      toast.error('Erro ao banir usuário');
    } else {
      toast.success(`${banDialog.sellerName} foi banido com sucesso`);
    }
    setBanDialog({ open: false, sellerId: null, sellerName: '' });
    setBanReason('');
  };

  const filterButtons: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'active', label: 'Ativos' },
    { value: 'hidden', label: 'Ocultos' },
    { value: 'sold', label: 'Vendidos' },
  ];

  return (
    <div className="mt-4 space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar anúncio..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchItems()} />
        </div>
        <Button onClick={fetchItems}>Buscar</Button>
        <Button onClick={() => setCreateDialogOpen(true)} className="gap-1.5">
          <Plus className="h-4 w-4" /> Novo Anúncio
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filterButtons.map(f => (
          <Button
            key={f.value}
            variant={statusFilter === f.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Foto</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Vendedor</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhum anúncio</TableCell></TableRow>
            ) : items.map(item => (
              <TableRow key={item.id}>
                <TableCell>
                  {item.images && item.images.length > 0 ? (
                    <Avatar 
                      className="h-10 w-10 rounded-md cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => openLightbox(item.images, 0)}
                    >
                      <AvatarImage src={item.images[0]} alt={item.title} className="object-cover" />
                      <AvatarFallback className="rounded-md"><ImageOff className="h-4 w-4 text-muted-foreground" /></AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                      <ImageOff className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium text-sm max-w-[200px] truncate">{item.title}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar 
                      className="h-7 w-7 cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => item.seller_avatar && openLightbox([item.seller_avatar], 0)}
                    >
                      <AvatarImage src={item.seller_avatar || undefined} alt={item.seller_name} />
                      <AvatarFallback className="text-xs">{item.seller_name?.charAt(0) || '?'}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm">{item.seller_name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{item.price ? `R$ ${Number(item.price).toFixed(2)}` : 'Grátis'}</TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap">
                    {!item.is_active && <Badge variant="secondary" className="text-xs">Oculto</Badge>}
                    {item.is_sold && <Badge className="text-xs bg-green-500">Vendido</Badge>}
                    {item.is_active && !item.is_sold && <Badge className="text-xs">Ativo</Badge>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" title={item.is_active ? 'Ocultar' : 'Mostrar'} onClick={() => toggleActive(item.id, !item.is_active)}>
                      {item.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" title={item.is_sold ? 'Marcar disponível' : 'Marcar vendido'} onClick={() => toggleSold(item.id, !item.is_sold)}>
                      <CheckCircle className={`h-4 w-4 ${item.is_sold ? 'text-green-500' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    {item.seller_id && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        title="Banir vendedor"
                        onClick={() => setBanDialog({ open: true, sellerId: item.seller_id, sellerName: item.seller_name || 'Vendedor' })}
                      >
                        <Ban className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ImageLightbox
        images={lightboxImages}
        initialIndex={lightboxIndex}
        alt="Foto do anúncio"
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />

      <AlertDialog open={banDialog.open} onOpenChange={(open) => { if (!open) { setBanDialog({ open: false, sellerId: null, sellerName: '' }); setBanReason(''); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Banir {banDialog.sellerName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação vai impedir o usuário de acessar o aplicativo. Ele será redirecionado para a página de banimento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input 
            placeholder="Motivo do banimento (opcional)" 
            value={banReason} 
            onChange={e => setBanReason(e.target.value)} 
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleBanSeller} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Banir usuário
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AdminCreateSellItemDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={fetchItems}
      />
    </div>
  );
};

export default AdminSellItems;
