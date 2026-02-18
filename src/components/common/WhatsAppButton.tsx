import React from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Botão de suporte via WhatsApp
 */
const WhatsAppButton = () => {
  const phoneNumber = "5533996539565"; // Formato: código do país + DDD + número sem espaços
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=Olá, preciso de suporte`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full"
    >
      <Button 
        variant="outline"
        size="sm"
        className="w-full text-green-600 border-green-200 hover:bg-green-50 dark:hover:bg-green-950/20 transition-all duration-200"
      >
        <MessageCircle className="h-4 w-4 mr-2" />
        Suporte via WhatsApp
      </Button>
    </a>
  );
};

export default WhatsAppButton;
