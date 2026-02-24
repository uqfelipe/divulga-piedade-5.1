import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Trash2 } from 'lucide-react';
import { logger } from '@/utils/logger';

const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cleaning, setCleaning] = useState(false);

  const fetchSettings = async () => {
    const { data } = await supabase.from('app_settings').select('*').limit(1).single();
    setSettings(data);
    setLoading(false);
  };

  useEffect(() => { fetchSettings(); }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);

    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      let currentSession = sessionData.session;

      if (!currentSession) {
        const { data: refreshedData, error: refreshError } = await supabase.auth.refreshSession();
        if (refreshError) {
          console.error('Erro ao renovar sessão:', refreshError);
        }
        currentSession = refreshedData.session;
      }

      if (sessionError || !currentSession) {
        toast.error('Sessão expirada. Faça login novamente.');
        return;
      }

      const { data: role, error: roleError } = await supabase.rpc('get_my_role');
      if (roleError) {
        console.error('Erro ao verificar role:', roleError);
      }

      if (role !== 'admin') {
        toast.error('Apenas administradores podem alterar essas configurações.');
        return;
      }

      const { error } = await supabase.from('app_settings').update({
        maintenance_mode: settings.maintenance_mode,
        maintenance_title: settings.maintenance_title,
        maintenance_message: settings.maintenance_message,
        maintenance_end_time: settings.maintenance_end_time || null,
        game_enabled: settings.game_enabled,
        allow_admin_access: settings.allow_admin_access,
        free_listings_enabled: settings.free_listings_enabled,
      }).eq('id', settings.id);

      if (error) {
        const detailedMessage = [error.message, error.details, error.hint, error.code]
          .filter(Boolean)
          .join(' | ');

        console.error('Erro ao salvar configurações app_settings:', {
          error,
          userId: currentSession.user.id,
          role,
        });

        toast.error(`Erro ao salvar: ${detailedMessage || 'falha desconhecida'}`);
        return;
      }

      toast.success('Configurações salvas');
    } catch (err: any) {
      console.error('Falha inesperada ao salvar app_settings:', err);
      toast.error(`Erro ao salvar: ${err?.message || 'falha inesperada'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleCleanupStorage = async () => {
    setCleaning(true);
    try {
      const { data, error } = await supabase.functions.invoke('cleanup-orphan-storage');
      if (error) throw error;
      toast.success(`✅ ${data.message}`, { duration: 8000 });
      logger.log('Cleanup details:', data.details);
    } catch (err: any) {
      toast.error(`Erro na limpeza: ${err.message}`);
    } finally {
      setCleaning(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (!settings) return <p className="text-center py-8 text-muted-foreground">Configurações não encontradas</p>;

  return (
    <div className="mt-4 space-y-4 max-w-2xl">
      <Card>
        <CardHeader><CardTitle className="text-base">Modo Manutenção</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Ativar Manutenção</Label>
            <Switch checked={settings.maintenance_mode} onCheckedChange={v => setSettings((s: any) => ({ ...s, maintenance_mode: v }))} />
          </div>
          <div><Label>Título</Label><Input value={settings.maintenance_title || ''} onChange={e => setSettings((s: any) => ({ ...s, maintenance_title: e.target.value }))} /></div>
          <div><Label>Mensagem</Label><Textarea value={settings.maintenance_message || ''} onChange={e => setSettings((s: any) => ({ ...s, maintenance_message: e.target.value }))} rows={3} /></div>
          <div><Label>Fim da Manutenção</Label><Input type="datetime-local" value={settings.maintenance_end_time ? settings.maintenance_end_time.slice(0, 16) : ''} onChange={e => setSettings((s: any) => ({ ...s, maintenance_end_time: e.target.value ? new Date(e.target.value).toISOString() : null }))} /></div>
          <div className="flex items-center justify-between">
            <Label>Permitir Acesso Admin</Label>
            <Switch checked={settings.allow_admin_access} onCheckedChange={v => setSettings((s: any) => ({ ...s, allow_admin_access: v }))} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Anúncios</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Label>Anúncios Gratuitos</Label>
            <Switch checked={settings.free_listings_enabled} onCheckedChange={v => setSettings((s: any) => ({ ...s, free_listings_enabled: v }))} />
          </div>
          <p className="text-xs text-muted-foreground mt-2">Quando ativado, todos os usuários podem publicar anúncios sem pagar a taxa e sem precisar do selo verificado.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Jogo</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Label>Habilitar Jogo</Label>
            <Switch checked={settings.game_enabled} onCheckedChange={v => setSettings((s: any) => ({ ...s, game_enabled: v }))} />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Salvando...</> : 'Salvar Configurações'}
      </Button>

      <Card className="border-destructive/30">
        <CardHeader><CardTitle className="text-base text-destructive">🗑️ Limpeza de Storage</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Remove imagens órfãs do Supabase Storage — arquivos sem referência em nenhuma tabela do banco.
            Auditoria realizada em 20/02/2026: <strong>~50 MB</strong> a liberar.
          </p>
          <Button
            variant="destructive"
            onClick={handleCleanupStorage}
            disabled={cleaning}
            className="w-full"
          >
            {cleaning
              ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Limpando Storage...</>
              : <><Trash2 className="h-4 w-4 mr-2" /> Executar Limpeza de Órfãos</>
            }
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSettings;
