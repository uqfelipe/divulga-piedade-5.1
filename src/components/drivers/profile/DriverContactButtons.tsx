
import React from 'react';
import { Phone, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DriverContactButtonsProps {
  phone?: string | null;
  whatsapp?: string | null;
}

const DriverContactButtons: React.FC<DriverContactButtonsProps> = ({ 
  phone, 
  whatsapp 
}) => {
  const handleCallDriver = () => {
    if (phone) {
      window.location.href = `tel:${phone}`;
    }
  };
  
  const handleWhatsAppMessage = () => {
    if (whatsapp) {
      const phoneNumber = whatsapp.replace(/\D/g, '');
      window.open(`https://wa.me/${phoneNumber}`, '_blank');
    }
  };
  
  if (!phone && !whatsapp) {
    return null;
  }

  return (
    <div className="flex gap-2 mt-3 w-full">
      {phone && (
        <Button 
          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
          onClick={handleCallDriver}
        >
          <Phone className="mr-2 h-4 w-4" /> Ligar
        </Button>
      )}
      
      {whatsapp && (
        <Button 
          variant="outline" 
          className="flex-1 border-border"
          onClick={handleWhatsAppMessage}
        >
          <MessageSquare className="mr-2 h-4 w-4" /> Chamar WhatsApp
        </Button>
      )}
    </div>
  );
};

export default DriverContactButtons;
