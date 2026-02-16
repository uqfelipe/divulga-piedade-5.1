import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { LogOut } from "lucide-react";
import { logger } from "@/utils/logger";
import ElegantAlert from "@/components/common/ElegantAlert";

interface LogoutButtonProps {
  onLogout?: () => void;
}

/**
 * Componente que exibe um botão para sair da conta com diálogo de confirmação.
 * 
 * @param onLogout - Função opcional que será chamada quando o usuário confirmar o logout
 */
const LogoutButton: React.FC<LogoutButtonProps> = ({ onLogout }) => {
  const { signOut } = useAuth();
  const { toast } = useToast();
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      
      if (onLogout) {
        onLogout();
      }
    } catch (error) {
      logger.error("Erro ao fazer logout:", error);
      toast({
        title: "Erro ao sair",
        description: "Não foi possível sair da sua conta. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="mt-3 mb-2 flex justify-center">
      <Button 
        variant="outline" 
        size="lg"
        onClick={() => setShowLogoutAlert(true)}
        className="group relative overflow-hidden border-2 border-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all duration-300 hover:scale-105 hover:shadow-lg"
      >
        <span className="flex items-center gap-2">
          <LogOut className="h-5 w-5 transition-transform group-hover:rotate-12" />
          Sair da conta
        </span>
      </Button>
      
      <ElegantAlert
        isOpen={showLogoutAlert}
        onClose={() => setShowLogoutAlert(false)}
        onConfirm={handleLogout}
        type="confirm"
        title="Sair da conta"
        message="Tem certeza que deseja sair da sua conta? Você precisará fazer login novamente para acessar o aplicativo."
        confirmText="Sair agora"
        cancelText="Cancelar"
      />
    </div>
  );
};

export default LogoutButton;
