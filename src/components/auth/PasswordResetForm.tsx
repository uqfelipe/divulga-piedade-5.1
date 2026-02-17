import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import EmailResetForm from "./EmailResetForm";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { logger } from "@/utils/logger";

// Esquema de validação para o email
const emailSchema = z.object({
  email: z.string().email({
    message: "Por favor, insira um email válido."
  })
});

/**
 * Componente para redefinição de senha
 * Gerencia o processo de envio do email de redefinição via SMTP personalizado
 */
const PasswordResetForm = () => {
  const {
    toast
  } = useToast();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCreateAccount, setShowCreateAccount] = useState(false);

  // Função para processar a solicitação de redefinição de senha
  const handleRequestReset = async (values: z.infer<typeof emailSchema>) => {
    setIsProcessing(true);
    setShowCreateAccount(false);
    try {
      const {
        data,
        error
      } = await supabase.functions.invoke("send-recovery-email", {
        body: {
          email: values.email.toLowerCase().trim()
        }
      });
      if (error) {
        logger.error("Recovery email error:", error);
        toast({
          title: "Erro na solicitação",
          description: "Ocorreu um erro ao enviar o email. Tente novamente.",
          variant: "destructive"
        });
      } else if (data?.notFound) {
        // Email não encontrado - mostrar opção de criar conta
        setShowCreateAccount(true);
        toast({
          title: "Email não encontrado",
          description: "Este email não está cadastrado. Crie uma conta para começar!",
          variant: "destructive"
        });
      } else if (data?.success) {
        toast({
          title: "Email enviado!",
          description: "Você receberá suas credenciais em instantes. Verifique também o spam."
        });
      }
    } catch (error) {
      logger.error("Password reset request error:", error);
      toast({
        title: "Erro na solicitação",
        description: "Ocorreu um erro ao enviar o email de recuperação. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };
  return <div className="space-y-4">
      <div className="text-center mb-4">
        <p className="text-sm text-muted-foreground">
          Digite seu email para receber um email com sua Senha de Acesso
        </p>
      </div>
      
      <EmailResetForm onSubmit={handleRequestReset} isProcessing={isProcessing} />

      {showCreateAccount && <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 text-center space-y-3">
          <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
            Este email não está cadastrado no sistema.
          </p>
          <Button onClick={() => navigate("/login")} className="w-full" variant="default">
            <UserPlus className="mr-2 h-4 w-4" />
            Criar uma Conta
          </Button>
        </div>}
      
      {!showCreateAccount && <div className="text-center mt-2">
          <p className="text-xs text-muted-foreground italic">
            Você receberá um email com seus dados de acesso (Email e senha). Verifique também sua caixa de spam caso não encontre o email.
          </p>
        </div>}
    </div>;
};
export default PasswordResetForm;