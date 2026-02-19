
import React from 'react';
import { Heart, Tag } from 'lucide-react';

interface EmptyStateProps {
  activeTab: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ activeTab }) => {
  const getIcon = () => {
    switch (activeTab) {
      case "items": return <Tag className="mx-auto h-12 w-12 text-muted-foreground mb-4" />;
      default: return <Heart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />;
    }
  };

  const getMessage = () => {
    switch (activeTab) {
      case "items": return "Você não tem itens à venda favoritos.";
      default: return "Você não tem itens favoritos salvos no momento.";
    }
  };

  return (
    <div className="text-center py-16">
      {getIcon()}
      <h3 className="text-lg font-medium mb-2">Nenhum favorito</h3>
      <p className="text-muted-foreground">{getMessage()}</p>
    </div>
  );
};

export default EmptyState;
