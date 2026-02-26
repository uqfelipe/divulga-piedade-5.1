import React from 'react';
import { Ban, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const Banned: React.FC = () => {
  const { signOut, user } = useAuth();

  const { data: banData } = useQuery({
    queryKey: ['ban-data', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase
        .from('profiles')
        .select('ban_reason, ban_image_url')
        .eq('id', user.id)
        .single();
      return data ?? null;
    },
    enabled: !!user,
  });

  const banReason = banData?.ban_reason ?? null;
  const banImageUrl = (banData as { ban_reason?: string; ban_image_url?: string } | null)?.ban_image_url ?? null;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="mx-auto w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
          <Ban className="h-10 w-10 text-destructive" />
        </div>
        
        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-foreground">Conta Suspensa</h1>
          <p className="text-muted-foreground">
            Sua conta foi suspensa por violar os termos de uso da plataforma. 
            Se você acredita que isso foi um erro, entre em contato com o suporte.
          </p>
          {banImageUrl && (
            <div className="mt-3 space-y-2">
              <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wide">Conteúdo reprovado</p>
              <img
                src={banImageUrl}
                alt="Conteúdo que causou o banimento"
                className="w-full max-h-48 object-cover rounded-lg border border-destructive/30 opacity-60 grayscale"
              />
            </div>
          )}
          {banReason && (
            <div className="mt-3 rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive text-left">
              <span className="font-semibold">Motivo:</span> {banReason}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <Button variant="outline" className="w-full gap-2" asChild>
            <a href="mailto:suporte@divulgacaratinga.com">
              <Mail className="h-4 w-4" /> Contatar Suporte
            </a>
          </Button>
          <Button variant="ghost" className="w-full" onClick={signOut}>
            Sair da conta
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Banned;
