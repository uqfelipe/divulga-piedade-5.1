
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';

interface DriverProfileErrorProps {
  error: string | null;
}

const DriverProfileError: React.FC<DriverProfileErrorProps> = ({ error }) => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header showBackButton title="Erro" centerTitle />
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Motorista não encontrado</h2>
          <p className="text-muted-foreground mb-4">{error || 'Não foi possível carregar os dados do motorista'}</p>
          <Button onClick={() => navigate(-1)}>Voltar</Button>
        </div>
      </div>
      <BottomNavigation />
    </div>
  );
};

export default DriverProfileError;
