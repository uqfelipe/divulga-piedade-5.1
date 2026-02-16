import React from 'react';
import { Bus } from 'lucide-react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import BusScheduleSection from '@/components/essencial/BusScheduleSection';
import { useSEO } from '@/hooks/useSEO';

const BusSchedules: React.FC = () => {
  useSEO({
    title: 'Horários de Ônibus - Piedade de Caratinga',
    description: 'Confira os horários de ônibus em Piedade de Caratinga. Linhas, destinos e horários atualizados para dias úteis, sábados, domingos e feriados.',
    keywords: 'horários ônibus piedade caratinga, transporte público piedade, linhas ônibus, horário ônibus'
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="container mx-auto px-4 py-6">
        {/* Header da página */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
            <Bus className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Horários de Ônibus</h1>
            <p className="text-sm text-muted-foreground">Piedade de Caratinga e região</p>
          </div>
        </div>

        {/* Seção de horários */}
        <BusScheduleSection />
      </main>

      <BottomNavigation />
    </div>
  );
};

export default BusSchedules;
