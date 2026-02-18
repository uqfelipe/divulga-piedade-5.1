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
    <>
      <Button 
        variant="ghost" 
        size="sm"
        onClick={() => setShowLogoutAlert(true)}
        className="w-full text-destructive hover:bg-destructive/10 transition-all duration-200"
      >
        <LogOut className="h-4 w-4 mr-2" />
        Sair da conta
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
    </>
  );
};

export default LogoutButton;
