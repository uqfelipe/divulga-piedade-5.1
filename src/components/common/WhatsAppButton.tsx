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
    <div className="mt-3 mb-2 flex justify-center">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Button 
          size="lg"
          className="group bg-green-500 hover:bg-green-600 text-white border-2 border-green-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg"
        >
          <span className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 transition-transform group-hover:rotate-12" />
            Suporte via WhatsApp
          </span>
        </Button>
      </a>
    </div>
  );
};

export default WhatsAppButton;
