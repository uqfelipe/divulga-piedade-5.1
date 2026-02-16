
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";

interface UserProfileErrorProps {
  onBackClick: () => void;
}

const UserProfileError: React.FC<UserProfileErrorProps> = ({ onBackClick }) => {
  const navigate = useNavigate();

  const handleNavigateToSignup = () => {
    navigate("/login");
  };

  return (
    <div className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-6 text-center">
          <div className="flex justify-center mb-4">
            <AlertCircle className="h-12 w-12 text-red-500" />
          </div>
          
          <h2 className="text-2xl font-bold mb-2">Perfil não encontrado</h2>
          
          <p className="mb-6 text-muted-foreground">
            Não foi possível encontrar o perfil solicitado ou ocorreu um erro ao buscar os dados. 
            Isso pode ter ocorrido porque:
          </p>
          
          <ul className="text-left text-sm text-muted-foreground mb-6 space-y-2">
            <li>• O usuário não existe</li>
            <li>• O perfil foi removido recentemente</li>
            <li>• Houve um problema de conexão com o servidor</li>
          </ul>
          
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button onClick={onBackClick} variant="outline">
              Voltar
            </Button>
            
            <Button onClick={handleNavigateToSignup}>
              Criar conta
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserProfileError;
