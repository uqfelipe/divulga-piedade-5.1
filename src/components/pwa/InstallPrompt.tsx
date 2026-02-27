import { useState, useEffect } from 'react';
import { X, Share, Plus, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInstallPrompt } from '@/hooks/pwa/useInstallPrompt';
import { motion, AnimatePresence } from 'framer-motion';

export const InstallPrompt = () => {
  const { isInstallable, isIOS, shouldShowPrompt, promptInstall, dismissPrompt } = useInstallPrompt();
  const [showBanner, setShowBanner] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (shouldShowPrompt) {
        setShowBanner(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [shouldShowPrompt]);

  const handleInstall = async () => {
    const installed = await promptInstall();
    if (installed) {
      setShowBanner(false);
    }
  };

  const handleDismiss = () => {
    dismissPrompt();
    setShowBanner(false);
  };

  const handleRemindLater = () => {
    dismissPrompt();
    setShowBanner(false);
  };

  if (!showBanner) return null;

  const iosSteps = [
    { icon: Share, text: 'Toque no ícone de Compartilhar', highlight: true },
    { icon: Plus, text: 'Selecione "Adicionar à Tela de Início"' },
    { icon: CheckCircle2, text: 'Confirme tocando em "Adicionar"' },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 100, opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', damping: 20, stiffness: 260 }}
        className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-sm safe-area-bottom"
      >
        <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
          {/* Header with gradient */}
          <div className="bg-gradient-to-r from-primary to-primary/80 p-4 relative">
            <button
              onClick={handleDismiss}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-4 h-4 text-white" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center shadow-lg">
                <img 
                  src="/pwa-192x192.png" 
                  alt="Divulga Caratinga" 
                  className="w-10 h-10 rounded-lg"
                />
              </div>

              <div className="flex-1 min-w-0 pr-6">
                <h3 className="font-bold text-white text-base">
                  Divulga Caratinga
                </h3>
                <p className="text-xs text-white/80 mt-0.5">
                  Instale o app na sua tela inicial
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            {isIOS ? (
              <>
                {!showIOSGuide ? (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Instale o app para acesso rápido, notificações e experiência completa offline.
                    </p>
                    <Button
                      size="sm"
                      onClick={() => setShowIOSGuide(true)}
                      className="w-full h-10 text-sm gap-2"
                    >
                      Como instalar no iPhone
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemindLater}
                      className="w-full h-9 text-xs gap-1.5 text-muted-foreground"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Lembrar depois
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-muted-foreground mb-3">
                      Siga os passos abaixo no Safari:
                    </p>
                    <div className="space-y-2.5">
                      {iosSteps.map((step, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.15 }}
                          className={`flex items-center gap-3 p-2.5 rounded-lg ${
                            step.highlight ? 'bg-primary/10 border border-primary/20' : 'bg-muted/50'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            step.highlight ? 'bg-primary text-primary-foreground' : 'bg-muted'
                          }`}>
                            <step.icon className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-medium flex-1">{step.text}</span>
                          <span className="text-xs text-muted-foreground font-medium">{index + 1}</span>
                        </motion.div>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowIOSGuide(false)}
                      className="w-full mt-2"
                    >
                      Voltar
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Acesso rápido da tela inicial</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Funciona offline</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Experiência de app nativo</span>
                </div>
                
                {isInstallable && (
                  <Button
                    size="lg"
                    onClick={handleInstall}
                    className="w-full h-11 text-sm gap-2 mt-2"
                  >
                    Instalar Agora
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRemindLater}
                  className="w-full h-9 text-xs gap-1.5 text-muted-foreground"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Lembrar depois
                </Button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
