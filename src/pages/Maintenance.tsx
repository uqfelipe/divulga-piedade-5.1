import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wrench, Clock, Mail, Phone } from 'lucide-react';
import { useMaintenance } from '@/contexts/MaintenanceContext';
import logoDivulga from '@/assets/background-divulga-caratinga.webp';

const Maintenance = () => {
  const { maintenanceTitle, maintenanceMessage, maintenanceEndTime } = useMaintenance();
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!maintenanceEndTime) return;
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const end = new Date(maintenanceEndTime).getTime();
      const difference = end - now;
      if (difference <= 0) { setTimeLeft(''); return; }
      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);
      if (hours > 0) { setTimeLeft(`${hours}h ${minutes}min ${seconds}s`); }
      else if (minutes > 0) { setTimeLeft(`${minutes}min ${seconds}s`); }
      else { setTimeLeft(`${seconds}s`); }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [maintenanceEndTime]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex flex-col items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div className="absolute top-20 left-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl" animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute bottom-20 right-10 w-48 h-48 bg-primary/5 rounded-full blur-3xl" animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 max-w-md w-full text-center space-y-8">
        <motion.div className="relative mx-auto w-28 h-28 flex items-center justify-center" animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}>
          <div className="absolute inset-0 bg-primary/10 rounded-full" />
          <motion.div className="absolute inset-2 bg-primary/20 rounded-full" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
          <Wrench className="w-12 h-12 text-primary relative z-10" />
        </motion.div>
        <motion.img src={logoDivulga} alt="Divulga Caratinga Logo" className="h-12 mx-auto object-contain" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }} />
        <motion.h1 className="text-3xl font-bold text-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }}>{maintenanceTitle || 'Estamos em Manutenção'}</motion.h1>
        <motion.p className="text-muted-foreground text-lg leading-relaxed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.5 }}>{maintenanceMessage || 'Nosso aplicativo está recebendo melhorias para você. Voltamos em breve!'}</motion.p>
        <motion.div className="relative h-2 bg-muted rounded-full overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.5 }}>
          <motion.div className="absolute inset-y-0 left-0 bg-primary rounded-full" initial={{ width: '0%' }} animate={{ width: ['0%', '70%', '30%', '90%', '50%', '100%', '0%'] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
        </motion.div>
        {timeLeft && (
          <motion.div className="flex items-center justify-center gap-2 text-primary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.5 }}>
            <Clock className="w-5 h-5" /><span className="font-medium">Previsão de retorno: {timeLeft}</span>
          </motion.div>
        )}
        <motion.div className="border-t border-border" initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 0.7, duration: 0.5 }} />
        <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.5 }}>
          <p className="text-sm text-muted-foreground">Precisa de ajuda urgente? Entre em contato:</p>
          <div className="flex items-center justify-center gap-4">
            <a href="https://wa.me/5538998622790" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-[#25D366] text-white rounded-lg hover:opacity-90 transition-opacity"><Phone className="w-4 h-4" /><span className="text-sm font-medium">WhatsApp</span></a>
            <a href="mailto:contato@divulgacaratinga.com" className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"><Mail className="w-4 h-4" /><span className="text-sm font-medium">Email</span></a>
          </div>
        </motion.div>
        <motion.p className="text-xs text-muted-foreground/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.5 }}>© {new Date().getFullYear()} Divulga Caratinga. Todos os direitos reservados.</motion.p>
      </motion.div>
    </div>
  );
};

export default Maintenance;