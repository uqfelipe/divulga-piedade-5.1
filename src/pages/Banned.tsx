import React from 'react';
import { Ban, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const Banned: React.FC = () => {
  const { signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="mx-auto w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
          <Ban className="h-10 w-10 text-destructive" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Conta Suspensa</h1>
          <p className="text-muted-foreground">
            Sua conta foi suspensa por violar os termos de uso da plataforma. 
            Se você acredita que isso foi um erro, entre em contato com o suporte.
          </p>
        </div>

        <div className="space-y-3">
          <Button variant="outline" className="w-full gap-2" asChild>
            <a href="mailto:suporte@divulgapiedade.com">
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
