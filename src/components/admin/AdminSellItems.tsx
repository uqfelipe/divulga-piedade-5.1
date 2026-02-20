import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Trash2, Eye, EyeOff, CheckCircle, ImageOff, Ban, X, AlertTriangle, ShieldAlert, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import ImageLightbox from '@/components/common/ImageLightbox';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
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

// ─── Types ──────────────────────────────────────────────────────────────────

type StatusFilter = 'all' | 'active' | 'hidden' | 'sold';

interface ReportedItem {
  sell_item_id: string;
  report_count: number;
  last_reported_at: string;
  title: string | null;
  seller_name: string | null;
  seller_avatar: string | null;
  seller_id: string | null;
  is_active: boolean | null;
  images: string[] | null;
}

// ─── Shared lightbox state (lifted up) ──────────────────────────────────────

interface LightboxState {
  open: boolean;
  images: string[];
  index: number;
}

// ─── AdminSellItems (main wrapper) ──────────────────────────────────────────

const AdminSellItems: React.FC = () => {
  const [lightbox, setLightbox] = useState<LightboxState>({ open: false, images: [], index: 0 });

  const openLightbox = (images: string[], index = 0) => setLightbox({ open: true, images, index });
  const closeLightbox = () => setLightbox(s => ({ ...s, open: false }));

  return (
    <div className="mt-4 space-y-4">
      <Tabs defaultValue="listings">
        <TabsList className="mb-4">
          <TabsTrigger value="listings">Anúncios</TabsTrigger>
          <TabsTrigger value="reports">
            <ShieldAlert className="h-4 w-4 mr-1.5" />
            Denúncias
          </TabsTrigger>
        </TabsList>

        <TabsContent value="listings">
          <ListingsTab openLightbox={openLightbox} />
        </TabsContent>

        <TabsContent value="reports">
          <ReportsTab openLightbox={openLightbox} />
        </TabsContent>
      </Tabs>

      <ImageLightbox
        images={lightbox.images}
        initialIndex={lightbox.index}
        alt="Foto do anúncio"
        isOpen={lightbox.open}
        onClose={closeLightbox}
      />
    </div>
  );
};

// ─── ListingsTab ────────────────────────────────────────────────────────────

interface TabProps {
  openLightbox: (images: string[], index?: number) => void;
}

const ListingsTab: React.FC<TabProps> = ({ openLightbox }) => {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [banDialog, setBanDialog] = useState<{ open: boolean; sellerId: string | null; sellerName: string }>({ open: false, sellerId: null, sellerName: '' });
  const [banReason, setBanReason] = useState('');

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
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar anúncio..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchItems()} />
        </div>
        <Button onClick={fetchItems}>Buscar</Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filterButtons.map(f => (
          <Button key={f.value} variant={statusFilter === f.value ? 'default' : 'outline'} size="sm" onClick={() => setStatusFilter(f.value)}>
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
                    <Avatar className="h-10 w-10 rounded-md cursor-pointer hover:opacity-80 transition-opacity" onClick={() => openLightbox(item.images, 0)}>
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
                    <Avatar className="h-7 w-7 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => item.seller_avatar && openLightbox([item.seller_avatar], 0)}>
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
                    {item.is_sold && <Badge className="text-xs" variant="default">Vendido</Badge>}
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
                      <Button variant="ghost" size="icon" title="Banir vendedor" onClick={() => setBanDialog({ open: true, sellerId: item.seller_id, sellerName: item.seller_name || 'Vendedor' })}>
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

      <AlertDialog open={banDialog.open} onOpenChange={(open) => { if (!open) { setBanDialog({ open: false, sellerId: null, sellerName: '' }); setBanReason(''); } }}>
        <AlertDialogContent className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Banir {banDialog.sellerName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação vai impedir o usuário de acessar o aplicativo. Ele será redirecionado para a página de banimento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input placeholder="Motivo do banimento (opcional)" value={banReason} onChange={e => setBanReason(e.target.value)} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleBanSeller} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Banir usuário
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// ─── ReportsTab ─────────────────────────────────────────────────────────────

type ReportFilter = 'all' | 'active' | 'hidden';

const ReportsTab: React.FC<TabProps> = ({ openLightbox }) => {
  const [reportedItems, setReportedItems] = useState<ReportedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ReportFilter>('all');
  const [clearDialog, setClearDialog] = useState<{ open: boolean; item: ReportedItem | null }>({ open: false, item: null });
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; item: ReportedItem | null }>({ open: false, item: null });

  const fetchReports = async () => {
    setLoading(true);

    // Query 1: buscar todas as denúncias
    const { data: reportsData, error: reportsError } = await supabase
      .from('sell_item_reports')
      .select('sell_item_id, created_at')
      .order('created_at', { ascending: false });

    if (reportsError) {
      toast.error('Erro ao carregar denúncias');
      setLoading(false);
      return;
    }

    const reports = reportsData || [];
    if (reports.length === 0) {
      setReportedItems([]);
      setLoading(false);
      return;
    }

    // Agrupar em memória para contar denúncias por item
    const grouped: Record<string, { report_count: number; last_reported_at: string }> = {};
    for (const row of reports) {
      const id = row.sell_item_id;
      if (!id) continue;
      if (!grouped[id]) {
        grouped[id] = { report_count: 0, last_reported_at: row.created_at || '' };
      }
      grouped[id].report_count += 1;
      if (row.created_at && row.created_at > grouped[id].last_reported_at) {
        grouped[id].last_reported_at = row.created_at;
      }
    }

    const uniqueItemIds = Object.keys(grouped);

    // Query 2: buscar dados dos itens denunciados
    const { data: itemsData, error: itemsError } = await supabase
      .from('sell_items')
      .select('id, title, seller_name, seller_avatar, seller_id, is_active, images')
      .in('id', uniqueItemIds);

    if (itemsError) {
      toast.error('Erro ao carregar dados dos anúncios');
      setLoading(false);
      return;
    }

    // Combinar dados em memória
    const itemsMap: Record<string, any> = {};
    for (const item of (itemsData || [])) {
      itemsMap[item.id] = item;
    }

    const result: ReportedItem[] = uniqueItemIds.map(id => {
      const item = itemsMap[id] || {};
      return {
        sell_item_id: id,
        report_count: grouped[id].report_count,
        last_reported_at: grouped[id].last_reported_at,
        title: item.title ?? null,
        seller_name: item.seller_name ?? null,
        seller_avatar: item.seller_avatar ?? null,
        seller_id: item.seller_id ?? null,
        is_active: item.is_active ?? null,
        images: item.images ?? null,
      };
    }).sort((a, b) => b.report_count - a.report_count);

    setReportedItems(result);
    setLoading(false);
  };

  useEffect(() => { fetchReports(); }, []);

  // Summary cards (baseado em todos os itens, sem filtro)
  const totalReported = reportedItems.length;
  const autoHidden = reportedItems.filter(i => i.report_count >= 10 && !i.is_active).length;
  const last24h = reportedItems.filter(i => {
    if (!i.last_reported_at) return false;
    return new Date(i.last_reported_at) > new Date(Date.now() - 24 * 60 * 60 * 1000);
  }).length;

  // Filtragem local por busca + status
  const filteredItems = reportedItems.filter(item => {
    const term = search.trim().toLowerCase();
    const matchSearch = !term ||
      (item.title || '').toLowerCase().includes(term) ||
      (item.seller_name || '').toLowerCase().includes(term);
    const matchFilter =
      filter === 'all' ? true :
      filter === 'hidden' ? !item.is_active :
      filter === 'active' ? !!item.is_active : true;
    return matchSearch && matchFilter;
  });

  const handleRestore = async (item: ReportedItem) => {
    const { error } = await supabase.from('sell_items').update({ is_active: true }).eq('id', item.sell_item_id);
    if (error) {
      toast.error('Erro ao restaurar anúncio');
    } else {
      toast.success('Anúncio restaurado com sucesso');
      fetchReports();
    }
  };

  const handleDelete = async () => {
    const item = deleteDialog.item;
    if (!item) return;
    const { error } = await supabase.from('sell_items').delete().eq('id', item.sell_item_id);
    if (error) {
      toast.error('Erro ao excluir anúncio');
    } else {
      toast.success('Anúncio excluído com sucesso');
    }
    setDeleteDialog({ open: false, item: null });
    fetchReports();
  };

  const handleClearReports = async (restoreItem: boolean) => {
    const item = clearDialog.item;
    if (!item) return;

    const { error } = await supabase.from('sell_item_reports').delete().eq('sell_item_id', item.sell_item_id);
    if (error) {
      toast.error('Erro ao limpar denúncias');
      setClearDialog({ open: false, item: null });
      return;
    }

    if (restoreItem && !item.is_active) {
      await supabase.from('sell_items').update({ is_active: true }).eq('id', item.sell_item_id);
      toast.success('Denúncias limpas e anúncio restaurado');
    } else {
      toast.success('Denúncias limpas com sucesso');
    }

    setClearDialog({ open: false, item: null });
    fetchReports();
  };

  const getStatusBadge = (item: ReportedItem) => {
    if (!item.is_active && item.report_count >= 10) {
      return <Badge variant="destructive" className="text-xs whitespace-nowrap">Oculto pelo trigger</Badge>;
    }
    if (!item.is_active) {
      return <Badge variant="secondary" className="text-xs whitespace-nowrap">Oculto manualmente</Badge>;
    }
    return <Badge className="text-xs">Ativo</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <AlertTriangle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalReported}</p>
                <p className="text-xs text-muted-foreground">Itens denunciados</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <EyeOff className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold text-destructive">{autoHidden}</p>
                <p className="text-xs text-muted-foreground">Ocultos automaticamente</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{last24h}</p>
                <p className="text-xs text-muted-foreground">Denúncias nas últimas 24h</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título ou vendedor..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'hidden'] as ReportFilter[]).map(f => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? 'default' : 'outline'}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Todos' : f === 'active' ? 'Ativos' : 'Ocultos'}
            </Button>
          ))}
        </div>
      </div>

      {/* Reports table */}
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Foto</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Vendedor</TableHead>
              <TableHead>Denúncias</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Última denúncia</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : filteredItems.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">{reportedItems.length === 0 ? 'Nenhum item denunciado' : 'Nenhum resultado para a busca'}</TableCell></TableRow>
            ) : filteredItems.map(item => (
              <TableRow key={item.sell_item_id}>
                {/* Foto */}
                <TableCell>
                  {item.images && item.images.length > 0 ? (
                    <Avatar className="h-10 w-10 rounded-md cursor-pointer hover:opacity-80 transition-opacity" onClick={() => openLightbox(item.images!, 0)}>
                      <AvatarImage src={item.images[0]} alt={item.title || ''} className="object-cover" />
                      <AvatarFallback className="rounded-md"><ImageOff className="h-4 w-4 text-muted-foreground" /></AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                      <ImageOff className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </TableCell>
                {/* Título */}
                <TableCell className="font-medium text-sm max-w-[180px] truncate">{item.title || '(sem título)'}</TableCell>
                {/* Vendedor */}
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={item.seller_avatar || undefined} alt={item.seller_name || ''} />
                      <AvatarFallback className="text-xs">{item.seller_name?.charAt(0) || '?'}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm truncate max-w-[100px]">{item.seller_name || 'Desconhecido'}</span>
                  </div>
                </TableCell>
                {/* Denúncias */}
                <TableCell>
                  <Badge
                    variant={item.report_count >= 10 ? 'destructive' : 'secondary'}
                    className={`text-xs font-bold ${item.report_count >= 10 ? '' : 'bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-300 dark:border-orange-700'}`}
                  >
                    {item.report_count} {item.report_count === 1 ? 'denúncia' : 'denúncias'}
                  </Badge>
                </TableCell>
                {/* Status */}
                <TableCell>{getStatusBadge(item)}</TableCell>
                {/* Última denúncia */}
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  {item.last_reported_at
                    ? formatDistanceToNow(new Date(item.last_reported_at), { addSuffix: true, locale: ptBR })
                    : '—'}
                </TableCell>
                {/* Ações */}
                <TableCell>
                  <div className="flex gap-1">
                    {!item.is_active && (
                      <Button variant="ghost" size="icon" title="Restaurar anúncio" onClick={() => handleRestore(item)}>
                        <Eye className="h-4 w-4 text-primary" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" title="Excluir anúncio" onClick={() => setDeleteDialog({ open: true, item })}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    <Button variant="ghost" size="icon" title="Limpar denúncias" onClick={() => setClearDialog({ open: true, item })}>
                      <X className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Clear reports dialog */}
      <AlertDialog open={clearDialog.open} onOpenChange={(open) => { if (!open) setClearDialog({ open: false, item: null }); }}>
        <AlertDialogContent className="max-w-md p-0 overflow-hidden gap-0 fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {/* Header colorido */}
          <div className="bg-orange-500/10 border-b border-orange-500/20 px-6 py-5 flex items-start gap-4">
            <div className="p-2.5 rounded-full bg-orange-500/20 shrink-0 mt-0.5">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
            </div>
            <div className="flex-1 min-w-0">
              <AlertDialogTitle className="text-base font-semibold leading-snug">
                Limpar denúncias
              </AlertDialogTitle>
              <p className="text-sm text-muted-foreground mt-0.5 truncate">
                {clearDialog.item?.title}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-4">
            {/* Preview do item */}
            {clearDialog.item && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                {clearDialog.item.images && clearDialog.item.images.length > 0 ? (
                  <img src={clearDialog.item.images[0]} alt="" className="h-12 w-12 rounded-md object-cover shrink-0" />
                ) : (
                  <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center shrink-0">
                    <ImageOff className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{clearDialog.item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Avatar className="h-4 w-4">
                      <AvatarImage src={clearDialog.item.seller_avatar || undefined} />
                      <AvatarFallback className="text-[9px]">{clearDialog.item.seller_name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground truncate">{clearDialog.item.seller_name}</span>
                  </div>
                </div>
                <Badge variant="destructive" className="shrink-0 text-xs">
                  {clearDialog.item.report_count} {clearDialog.item.report_count === 1 ? 'denúncia' : 'denúncias'}
                </Badge>
              </div>
            )}

            <AlertDialogDescription className="text-sm text-muted-foreground">
              Isso removerá <span className="font-semibold text-foreground">todas as {clearDialog.item?.report_count} {clearDialog.item?.report_count === 1 ? 'denúncia' : 'denúncias'}</span> deste anúncio permanentemente.
            </AlertDialogDescription>

            {clearDialog.item && !clearDialog.item.is_active && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <Eye className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-sm text-blue-700 dark:text-blue-400">
                  Este anúncio está <strong>oculto</strong>. Você pode restaurá-lo ao mesmo tempo que limpa as denúncias.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 pb-5 flex flex-col sm:flex-row gap-2 justify-end">
            <AlertDialogCancel className="mt-0">Cancelar</AlertDialogCancel>
            {clearDialog.item && !clearDialog.item.is_active ? (
              <>
                <Button variant="outline" onClick={() => handleClearReports(false)}>
                  <X className="h-4 w-4 mr-1.5" />
                  Só limpar denúncias
                </Button>
                <AlertDialogAction onClick={() => handleClearReports(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Eye className="h-4 w-4 mr-1.5" />
                  Limpar e restaurar
                </AlertDialogAction>
              </>
            ) : (
              <AlertDialogAction onClick={() => handleClearReports(false)} className="bg-orange-500 text-white hover:bg-orange-600">
                <X className="h-4 w-4 mr-1.5" />
                Limpar denúncias
              </AlertDialogAction>
            )}
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete item dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => { if (!open) setDeleteDialog({ open: false, item: null }); }}>
        <AlertDialogContent className="max-w-md p-0 overflow-hidden gap-0 fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {/* Header */}
          <div className="bg-destructive/10 border-b border-destructive/20 px-6 py-5 flex items-start gap-4">
            <div className="p-2.5 rounded-full bg-destructive/20 shrink-0 mt-0.5">
              <Trash2 className="h-5 w-5 text-destructive" />
            </div>
            <div className="flex-1 min-w-0">
              <AlertDialogTitle className="text-base font-semibold leading-snug">
                Excluir anúncio permanentemente
              </AlertDialogTitle>
              <p className="text-sm text-muted-foreground mt-0.5 truncate">
                {deleteDialog.item?.title}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-4">
            {deleteDialog.item && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                {deleteDialog.item.images && deleteDialog.item.images.length > 0 ? (
                  <img src={deleteDialog.item.images[0]} alt="" className="h-12 w-12 rounded-md object-cover shrink-0" />
                ) : (
                  <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center shrink-0">
                    <ImageOff className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{deleteDialog.item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Avatar className="h-4 w-4">
                      <AvatarImage src={deleteDialog.item.seller_avatar || undefined} />
                      <AvatarFallback className="text-[9px]">{deleteDialog.item.seller_name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground truncate">{deleteDialog.item.seller_name}</span>
                  </div>
                </div>
              </div>
            )}

            <AlertDialogDescription className="text-sm text-muted-foreground">
              Esta ação é <span className="font-semibold text-destructive">permanente e irreversível</span>. O anúncio e todas as suas denúncias serão removidos do sistema.
            </AlertDialogDescription>
          </div>

          {/* Footer */}
          <div className="px-6 pb-5 flex flex-col sm:flex-row gap-2 justify-end">
            <AlertDialogCancel className="mt-0">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              <Trash2 className="h-4 w-4 mr-1.5" />
              Excluir anúncio
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminSellItems;
