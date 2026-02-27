import { Download, Share, Plus, Check, Apple, Chrome } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInstallPrompt } from '@/hooks/pwa/useInstallPrompt';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { motion } from 'framer-motion';

const Install = () => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = useInstallPrompt();

  const handleInstall = async () => {
    await promptInstall();
  };

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-lg mx-auto px-4 py-8 pb-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="text-center"
          >
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">
              App já instalado!
            </h1>
            <p className="text-muted-foreground">
              O Divulga Caratinga já está instalado no seu dispositivo.
              Procure o ícone na sua tela inicial.
            </p>
          </motion.div>
        </main>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container max-w-lg mx-auto px-4 py-8 pb-24">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="w-24 h-24 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg overflow-hidden">
            <img
              src="/pwa-192x192.png"
              alt="Divulga Caratinga"
              className="w-24 h-24"
            />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-3">
            Instale o Divulga Caratinga
          </h1>
          <p className="text-muted-foreground">
            Tenha acesso rápido ao app direto da sua tela inicial,
            sem precisar abrir o navegador.
          </p>
        </motion.div>

        {/* Benefits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="grid gap-3 mb-8"
        >
          {[
            'Acesso rápido com um toque',
            'Funciona offline',
            'Notificações em tempo real',
            'Experiência de app nativo',
          ].map((benefit, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="flex items-center gap-3 bg-card border border-border rounded-xl p-4"
            >
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Check className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm text-foreground">{benefit}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Install Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="space-y-6"
        >
          {isInstallable && (
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 text-center">
              <Chrome className="w-10 h-10 text-primary mx-auto mb-4" />
              <h2 className="font-semibold text-foreground mb-2">
                Chrome / Edge / Samsung Internet
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Clique no botão abaixo para instalar o app
              </p>
              <Button onClick={handleInstall} size="lg" className="w-full gap-2">
                <Download className="w-5 h-5" />
                Instalar Agora
              </Button>
            </div>
          )}

          {isIOS && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <Apple className="w-10 h-10 text-foreground mx-auto mb-4" />
              <h2 className="font-semibold text-foreground text-center mb-4">
                iPhone / iPad (Safari)
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-primary font-semibold text-sm">
                    1
                  </div>
                  <div>
                    <p className="text-sm text-foreground font-medium">
                      Toque no botão Compartilhar
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      <Share className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">
                        (ícone na barra inferior)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-primary font-semibold text-sm">
                    2
                  </div>
                  <div>
                    <p className="text-sm text-foreground font-medium">
                      Role para baixo e toque em
                    </p>
                    <div className="flex items-center gap-1 mt-1 bg-muted/50 rounded-lg px-2 py-1 w-fit">
                      <Plus className="w-4 h-4 text-primary" />
                      <span className="text-xs text-foreground">
                        Adicionar à Tela de Início
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-primary font-semibold text-sm">
                    3
                  </div>
                  <div>
                    <p className="text-sm text-foreground font-medium">
                      Confirme tocando em "Adicionar"
                    </p>
                    <span className="text-xs text-muted-foreground">
                      O app aparecerá na sua tela inicial
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isInstallable && !isIOS && (
            <div className="bg-card border border-border rounded-2xl p-6 text-center">
              <Chrome className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
              <h2 className="font-semibold text-foreground mb-2">
                Android (Chrome)
              </h2>
              <div className="text-left space-y-4 mt-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-primary font-semibold text-sm">
                    1
                  </div>
                  <p className="text-sm text-foreground">
                    Toque no menu <strong>⋮</strong> (três pontos) no canto superior direito
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-primary font-semibold text-sm">
                    2
                  </div>
                  <p className="text-sm text-foreground">
                    Toque em <strong>"Instalar app"</strong> ou <strong>"Adicionar à tela inicial"</strong>
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-primary font-semibold text-sm">
                    3
                  </div>
                  <p className="text-sm text-foreground">
                    Confirme a instalação tocando em <strong>"Instalar"</strong>
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </main>
      <BottomNavigation />
    </div>
  );
};

export default Install;
