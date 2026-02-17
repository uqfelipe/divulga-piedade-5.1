
import React from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from "@/components/ui/badge";
import { logger } from '@/utils/logger';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  businessName: string;
  businessId?: string | number;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose, businessName, businessId }) => {
  const { items, removeFromCart, updateQuantity, getTotal, clearCart, getItemsCount } = useCart();
  const { toast } = useToast();
  const totalItems = getItemsCount();

  const handleWhatsAppOrder = async () => {
    if (items.length === 0) return;

    try {
      // Buscar o telefone do comércio pelo business_id
      let phoneNumber = '';
      
      if (businessId) {
        // Converter businessId para número para garantir tipo correto
        const businessIdNumber = typeof businessId === 'string' ? parseInt(businessId, 10) : businessId;
        // Use public view to get phone (doesn't expose sensitive data)
        const { data, error } = await supabase
          .from('business_profiles_public')
          .select('phone')
          .eq('business_id', businessIdNumber)
          .single();
          
        if (error) {
          logger.error('Erro ao buscar o telefone do comércio:', error);
          throw new Error('Não foi possível encontrar o telefone do comércio');
        }
        
        if (data && data.phone) {
          phoneNumber = data.phone;
          // Remove caracteres não numéricos
          phoneNumber = phoneNumber.replace(/\D/g, '');
          
          // Se não começa com 55 (código Brasil), adicione
          if (!phoneNumber.startsWith('55')) {
            phoneNumber = `55${phoneNumber}`;
          }
        } else {
          throw new Error('Este comércio não possui um número de telefone cadastrado');
        }
      } else {
        throw new Error('ID do comércio não fornecido');
      }

      // Prepare the order message
      let message = `Olá! Gostaria de fazer um pedido de ${businessName}:\n\n`;
      
      items.forEach(item => {
        message += `• ${item.quantity}x ${item.name} - ${formatCurrency(item.price * item.quantity)}\n`;
      });
      
      message += `\nTotal: ${formatCurrency(getTotal())}`;
      
      // Encode the message for WhatsApp
      const encodedMessage = encodeURIComponent(message);
      
      // Open WhatsApp with the pre-filled message to the business number
      window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
      
      // Mostrar mensagem de sucesso
      toast({
        title: "Pedido enviado!",
        description: "Seu pedido foi enviado para o WhatsApp do comércio",
        duration: 3000,
      });
      
      // Limpar o carrinho após o envio do pedido
      clearCart();
      
      // Fechar o drawer
      onClose();
    } catch (error: any) {
      logger.error('Erro ao processar o pedido:', error);
      
      // Mostrar mensagem de erro
      toast({
        title: "Erro ao enviar pedido",
        description: error.message || "Não foi possível enviar o pedido. Tente novamente mais tarde.",
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  return (
    <Drawer open={open} onOpenChange={onClose} direction="right">
      <DrawerContent className="fixed right-0 top-0 bottom-0 left-auto h-full w-full sm:max-w-md flex flex-col rounded-none mt-0">
        <DrawerHeader className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DrawerTitle>Carrinho</DrawerTitle>
              {totalItems > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {totalItems} {totalItems === 1 ? 'item' : 'itens'}
                </Badge>
              )}
            </div>
            <Button 
              size="icon" 
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-red-500 hover:bg-red-600 text-white transition-transform hover:scale-110"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          {items.length > 0 && (
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs flex gap-1"
              onClick={clearCart}
            >
              <Trash2 className="h-3 w-3" />
              Limpar carrinho
            </Button>
          )}
        </DrawerHeader>
        
        <div className="flex-1 mt-4 overflow-auto">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <div className="bg-slate-100 rounded-full p-3 mb-3">
                <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-sm text-muted-foreground">Seu carrinho está vazio</p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-4" 
                onClick={onClose}
              >
                Adicionar produtos
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3 border-b pb-3">
                  {item.image ? (
                    <div className="h-16 w-16 bg-slate-200 rounded overflow-hidden">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-16 w-16 bg-slate-200 rounded flex items-center justify-center">
                      <span className="text-slate-400 text-xs">Sem imagem</span>
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <h4 className="text-sm font-medium">{item.name}</h4>
                    <div className="text-sm font-semibold text-primary mt-1">
                      {formatCurrency(item.price)}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="text-sm w-4 text-center">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <DrawerFooter className="mt-auto pt-4 border-t">
          <div className="w-full space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Total ({totalItems} {totalItems === 1 ? 'item' : 'itens'})</span>
              <span className="text-lg font-bold">{formatCurrency(getTotal())}</span>
            </div>
            
            <Button 
              className="w-full"
              disabled={items.length === 0}
              onClick={handleWhatsAppOrder}
            >
              Fazer pedido pelo WhatsApp
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default CartDrawer;
