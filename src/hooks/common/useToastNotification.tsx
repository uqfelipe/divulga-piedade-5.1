import { useToast } from '@/hooks/use-toast';

export const useToastNotification = () => {
  const { toast } = useToast();

  const showSuccess = (title: string, description?: string) => {
    toast({
      title,
      description,
      duration: 3000,
    });
  };

  const showError = (title: string, description?: string) => {
    toast({
      title,
      description,
      variant: 'destructive',
      duration: 3000,
    });
  };

  const showInfo = (title: string, description?: string) => {
    toast({
      title,
      description,
      duration: 3000,
    });
  };

  const showLoginRequired = () => {
    showError(
      "Login necessário",
      "Você precisa estar logado para realizar esta ação."
    );
  };

  return {
    showSuccess,
    showError,
    showInfo,
    showLoginRequired,
    toast
  };
};
