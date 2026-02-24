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


  const handleDeleteAccount = () => {
    setDeleteDialogOpen(true);
  };

  const confirmDeleteAccount = async () => {
    if (!user) return;

    setIsDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-user-account');

      if (error) {
        const msg = error.message || '';
        if (msg.includes('401') || msg.includes('Unauthorized') || msg.includes('JWT')) {
          throw new Error('Sua sessão expirou. Faça login novamente.');
        }
        throw error;
      }

      if (data && !data.success) {
        throw new Error(`Exclusão falhou: ${(data.errors || []).join(', ')}`);
      }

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
    handleDeleteAccount,
    confirmDeleteAccount,
    deleteDialogOpen,
    setDeleteDialogOpen,
    isDeleting,
  };
};
