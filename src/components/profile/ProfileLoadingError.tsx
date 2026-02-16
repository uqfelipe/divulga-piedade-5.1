
import React from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";

interface ProfileLoadingErrorProps {
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}

/**
 * Componente que exibe estados de carregamento e erro para o perfil do usuário.
 * 
 * @param isLoading - Estado de carregamento dos dados do perfil
 * @param error - Objeto de erro, se houver algum problema ao carregar o perfil
 * @param onRetry - Função para tentar carregar os dados novamente
 */
const ProfileLoadingError: React.FC<ProfileLoadingErrorProps> = ({ 
  isLoading, 
  error, 
  onRetry 
}) => {
  // Mostra o indicador de carregamento quando os dados estão sendo obtidos
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Carregando seu perfil...</p>
        </div>
      </div>
    );
  }

  // Exibe mensagem de erro e botão para tentar novamente se ocorrer um erro
  if (error) {
    let errorMessage = "Erro ao carregar perfil. Tente novamente.";
    
    // Check for specific error types
    if (error.message?.includes("JSON")) {
      errorMessage = "Erro ao processar os dados do perfil. O perfil pode não existir ainda.";
    } else if (error.message?.includes("network")) {
      errorMessage = "Erro de conexão. Verifique sua internet e tente novamente.";
    } else if (error.message?.includes("permission")) {
      errorMessage = "Você não tem permissão para acessar este perfil.";
    }
    
    return (
      <div className="py-8">
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4 mr-2" />
          <AlertTitle>Erro ao carregar perfil</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
        
        <div className="flex justify-center">
          <Button onClick={onRetry} className="mt-2">Tentar novamente</Button>
        </div>
      </div>
    );
  }

  // Retorna null quando não há carregamento nem erro
  return null;
};

export default ProfileLoadingError;
