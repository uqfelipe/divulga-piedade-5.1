
import React from "react";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";

// Esquema para validação do email
const emailSchema = z.object({
  email: z.string().email({
    message: "Por favor, insira um email válido.",
  }),
});

interface EmailResetFormProps {
  onSubmit: (values: z.infer<typeof emailSchema>) => Promise<void>;
  isProcessing: boolean;
}

/**
 * Formulário para solicitação de redefinição de senha
 * @param onSubmit Função para processar o envio do formulário
 * @param isProcessing Estado indicando se está processando a solicitação
 */
const EmailResetForm = ({ onSubmit, isProcessing }: EmailResetFormProps) => {
  // Inicialização do formulário com React Hook Form e validação Zod
  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  return (
    <Form {...emailForm}>
      <form onSubmit={emailForm.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={emailForm.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <Input 
                    type="email" 
                    placeholder="Digite seu email" 
                    className="h-12 rounded-xl pl-10" 
                    {...field} 
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button 
          type="submit"
          className="w-full h-12 bg-divulga-blue hover:bg-divulga-blue/90 text-white rounded-xl"
          disabled={isProcessing}
        >
          {isProcessing ? (
            <div className="flex items-center justify-center">
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              <span>Enviando...</span>
            </div>
          ) : (
            "Pedir Senha de Acesso"
          )}
        </Button>
      </form>
    </Form>
  );
};

export default EmailResetForm;
