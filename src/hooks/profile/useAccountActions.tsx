import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";

export const useAccountActions = () => {
  const { signOut, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      logger.error("Error signing out:", error);
      toast({
        title: "Erro ao desconectar",
        description: "Não foi possível desconectar. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleSupport = () => {
    toast({
      title: "Ajuda e Suporte",
      description: "A seção de ajuda e suporte será implementada em breve.",
    });
  };

  const handleDeleteAccount = () => {
    setDeleteDialogOpen(true);
  };

  const confirmDeleteAccount = async () => {
    if (!user) return;

    setIsDeleting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { error } = await supabase.functions.invoke('delete-user-account', {
        headers: {
          Authorization: `Bearer ${session?.access_token}`
        }
      });

      if (error) throw error;

      // Desconecta imediatamente
      await signOut();
      
      // Mostra mensagem de sucesso
      toast({
        title: "✅ Conta excluída com sucesso",
        description: "Seu perfil e dados foram removidos permanentemente. Você não poderá mais fazer login com este email.",
        duration: 6000,
      });

      // Redireciona para login após 1 segundo
      setTimeout(() => {
        navigate('/login');
      }, 1000);

    } catch (error) {
      logger.error("Error deleting account:", error);
      toast({
        title: "Erro ao excluir conta",
        description: "Não foi possível excluir sua conta. Tente novamente ou entre em contato com o suporte.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  return {
    handleLogout,
    handleSupport,
    handleDeleteAccount,
    confirmDeleteAccount,
    deleteDialogOpen,
    setDeleteDialogOpen,
    isDeleting,
  };
};
