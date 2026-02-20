import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Search, Eye, EyeOff, ExternalLink, CheckCircle, XCircle, Pencil, Trash2, CalendarIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const AdminBusinesses: React.FC = () => {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [loading, setLoading] = useState(true);
  const [datePickerOpen, setDatePickerOpen] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const navigate = useNavigate();

  const fetchBusinesses = async () => {
    setLoading(true);
    let query = supabase.from('business_profiles').select('business_id, name, slug, avatar_url, category, oculto, data_expirar, plano_contratado, aprovado, user_id').order('name');
    if (search) query = query.ilike('name', `%${search}%`);
    if (filter === 'pending') query = query.eq('aprovado', false);
    if (filter === 'approved') query = query.eq('aprovado', true);
    const { data } = await query;
    setBusinesses(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchBusinesses(); }, [filter]);

  const toggleVisibility = async (id: number, oculto: boolean) => {
    await supabase.from('business_profiles').update({ oculto }).eq('business_id', id);
    toast.success(oculto ? 'Comércio ocultado' : 'Comércio visível');
    fetchBusinesses();
  };

  const toggleApproval = async (business: any) => {
    const newAprovado = !business.aprovado;
    await supabase.from('business_profiles').update({ aprovado: newAprovado }).eq('business_id', business.business_id);
    
    if (newAprovado && business.user_id) {
      await supabase.from('notifications').insert({
        user_id: business.user_id,
        title: '🎉 Comércio aprovado!',
        message: `Seu comércio "${business.name}" foi aprovado e já está visível no aplicativo.`,
        type: 'success',
        action_url: `/c/${business.slug || business.business_id}`,
      });
    }
    
    toast.success(newAprovado ? 'Comércio aprovado' : 'Aprovação removida');
    fetchBusinesses();
  };

  const deleteBusiness = async (business: any) => {
    const { error } = await supabase.from('business_profiles').delete().eq('business_id', business.business_id);
    if (error) {
      toast.error('Erro ao excluir comércio');
      return;
    }
    toast.success(`"${business.name}" excluído com sucesso`);
    fetchBusinesses();
  };

  const updateExpiration = async (businessId: number) => {
    if (!selectedDate) return;
    // Set to end of day
    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);

    const { error } = await supabase
      .from('business_profiles')
      .update({ data_expirar: endOfDay.toISOString() })
      .eq('business_id', businessId);

    if (error) {
      toast.error('Erro ao atualizar expiração');
      return;
    }
    toast.success('Data de expiração atualizada!');
    setDatePickerOpen(null);
    setSelectedDate(undefined);
    fetchBusinesses();
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar comércio..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" onKeyDown={e => e.key === 'Enter' && fetchBusinesses()} />
        </div>
        <div className="flex gap-2">
          <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => { setFilter('all'); }}>Todos</Button>
          <Button variant={filter === 'pending' ? 'default' : 'outline'} size="sm" onClick={() => { setFilter('pending'); }}>Pendentes</Button>
          <Button variant={filter === 'approved' ? 'default' : 'outline'} size="sm" onClick={() => { setFilter('approved'); }}>Aprovados</Button>
        </div>
        <Button onClick={fetchBusinesses}>Buscar</Button>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Comércio</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Plano</TableHead>
              <TableHead>Expiração</TableHead>
              <TableHead>Aprovado</TableHead>
              <TableHead>Visibilidade</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
            ) : businesses.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Nenhum comércio</TableCell></TableRow>
            ) : businesses.map(b => (
              <TableRow key={b.business_id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8"><AvatarImage src={b.avatar_url || ''} /><AvatarFallback>{b.name?.charAt(0)}</AvatarFallback></Avatar>
                    <span className="font-medium text-sm">{b.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{b.category || '-'}</TableCell>
                <TableCell className="text-sm">{b.plano_contratado || '-'}</TableCell>
                <TableCell className="text-sm">
                  <div className="flex items-center gap-1">
                    {b.data_expirar ? (
                      <Badge variant={new Date(b.data_expirar) < new Date() ? 'destructive' : 'default'} className="text-xs whitespace-nowrap">
                        {new Date(b.data_expirar) < new Date() ? '⚠ ' : ''}
                        {new Date(b.data_expirar).toLocaleDateString('pt-BR')}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-xs">Sem data</span>
                    )}
                    <Popover
                      open={datePickerOpen === b.business_id}
                      onOpenChange={(open) => {
                        if (open) {
                          setDatePickerOpen(b.business_id);
                          setSelectedDate(b.data_expirar ? new Date(b.data_expirar) : undefined);
                        } else {
                          setDatePickerOpen(null);
                          setSelectedDate(undefined);
                        }
                      }}
                    >
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6" title="Alterar expiração">
                          <CalendarIcon className="h-3 w-3" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          initialFocus
                          locale={ptBR}
                          className={cn("p-3 pointer-events-auto")}
                        />
                        <div className="flex gap-2 p-3 pt-0 border-t">
                          <Button
                            size="sm"
                            className="flex-1"
                            disabled={!selectedDate}
                            onClick={() => updateExpiration(b.business_id)}
                          >
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => { setDatePickerOpen(null); setSelectedDate(undefined); }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={b.aprovado ? 'default' : 'secondary'} className="text-xs">
                    {b.aprovado ? 'Aprovado' : 'Pendente'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={b.oculto ? 'secondary' : 'default'} className="text-xs">
                    {b.oculto ? 'Oculto' : 'Visível'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => toggleApproval(b)} title={b.aprovado ? 'Remover aprovação' : 'Aprovar'}>
                      {b.aprovado ? <XCircle className="h-4 w-4 text-destructive" /> : <CheckCircle className="h-4 w-4 text-green-500" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/c/${b.slug || b.business_id}`)} title="Ver perfil">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/gerenciar-loja?admin_edit=${b.business_id}`)} title="Editar comércio">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => toggleVisibility(b.business_id, !b.oculto)} title={b.oculto ? 'Tornar visível' : 'Ocultar'}>
                      {b.oculto ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" title="Excluir comércio">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir comércio</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir "{b.name}"? Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteBusiness(b)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminBusinesses;
